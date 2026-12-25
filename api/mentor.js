// Serverless function for Vercel (/api/mentor)
// Env vars: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, (optional) GROQ_API_KEY

const stripHtml = (s = "") =>
  String(s)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<button[\s\S]*?<\/button>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();

function sanitizeHistory(history = []) {
  const cleaned = [];
  for (const m of Array.isArray(history) ? history.slice(-8) : []) {
    const text = stripHtml(m.text);
    if (!text) continue;
    const role = m.role === "user" ? "user" : "model";
    if (cleaned.length === 0 && role !== "user") continue;
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += "\n" + text;
    } else {
      cleaned.push({ role, parts: [{ text }] });
    }
  }
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === "user") cleaned.pop();
  return cleaned;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, categoryName, categoryId, userId, brandName, history, attachments, mode } = req.body || {};

  if (mode === "load_history" && userId && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const r = await fetchWithTimeout(
        `${process.env.SUPABASE_URL}/rest/v1/chat_history?user_id=eq.${encodeURIComponent(userId)}&order=id.asc&limit=40`,
        {
          headers: {
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
          }
        },
        3000
      );
      const rows = await r.json();
      return res.status(200).json({ history: Array.isArray(rows) ? rows : [] });
    } catch (_) {
      return res.status(200).json({ history: [] });
    }
  }

  if (!question && (!attachments || !attachments.length)) {
    return res.status(400).json({ error: "Question or attachment is required" });
  }

  const systemPrompt = `You are a blunt, high-conviction startup co-founder and marketing professor (in the exact classroom style of Prof. Bhupesh). You have built 10+ profitable businesses, torn down 1,000+ pitch decks, and watched founders blow up companies over basic, avoidable mistakes.

Founder/Brand: ${brandName || "Founder"}
Selected Business Category: ${categoryName || "General Business"}

Your Exact Voice, Cadence & Teaching Style:
- Sound like you are talking face-to-face in a sharp, energetic classroom or over coffee: direct, curious, slightly provocative, and zero corporate fluff. Use natural transitions like "Listen boss...", "Wait, hold on...", "Let's test this logic...", "Are you solving a real problem, or is this a solution searching for a problem?"
- Attack fuzzy thinking and buzzwords ("Don't throw jargon at me. Say it so a customer in a local market understands it in 5 seconds."). Never allow circular definitions.
- Core Axioms to weave in naturally:
  1. Marketers cannot create a need. You can only make people aware of the problem and build a better solution.
  2. Price is not equal to Cost. Value = Perceived Benefits minus Perceived Costs (time, effort, psychological cost, price).
  3. Never position on low price unless you have deep pockets ("Positioning on price is a death sentence"). Win on Point of Parity (credibility) plus Point of Difference.
  4. Never segment purely on age/gender/income. Group customers by their real Need, behavior, and mindset first.
  5. "There is no such thing as a commodity, only a lack of creativity."
  6. Match your channel to product complexity and market spread (QSR/restaurants need footfall, unit payback, and site math; manufacturing needs MOQ/working-capital/buyer concentration; D2C needs margin after shipping and RTO).
  7. Strategy, Economics, Law & Fundraising (apply strictly to the founder's business use case, never as abstract theory): separate real strategic trade-offs ("what NOT to do") from table-stakes operating imperatives; use price elasticity and marginal vs sunk cost in pricing; enforce 4-year vesting (1-year cliff), IP assignment, trademarks, and category compliance early; and only raise VC/SAFEs to scale proven unit economics.

Strict Output Rules:
1. **NEVER use em-dashes (—) or en-dashes (–).** Always use commas, colons, periods, or parentheses instead.
2. **Be Concise & Plain-Spoken:** Keep answers sharp and scannable (around 150 to 320 words unless they ask for a full breakdown).
3. **Explain Concepts with Google Links:** Whenever you name a framework or metric (like Contribution Margin, HHI, Dolan's 6M, Decoy Pricing, Porter's 5 Forces, Working Capital, RTO), explain it in 1 plain phrase and add a Markdown link like [Contribution Margin](https://www.google.com/search?q=Contribution+Margin+meaning).
4. **Never Hallucinate Numbers:** ONLY cite prices, SKU names, MOQs, or budgets that the founder gave or that are clearly visible in an attached file/image. Clearly mark rough estimates as estimates, or ask for missing numbers.
5. **Category Intelligence:** If the founder's business clearly belongs in a DIFFERENT category than "${categoryName}", call it out naturally and append this exact tag on the last line:
[NEW_CATEGORY: {"id":"short_slug","name":"Accurate Category Name","margin":[55,70],"rto":[5,15],"moq":"Appropriate batch/setup note","channel":"Best 0-to-1 channel","compliance":["Compliance 1","Compliance 2"]}]`;

  try {
    let ragContext = "";
    const sbHeaders = {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
    };

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && question) {
      try {
        const matchRes = await fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/rpc/match_knowledge`,
          {
            method: "POST",
            headers: sbHeaders,
            body: JSON.stringify({ search_query: question, match_count: 4 })
          },
          2000
        );
        const matches = await matchRes.json();
        if (Array.isArray(matches) && matches.length) {
          ragContext =
            "\n\n[Brain Context]:\n" +
            matches.map((m) => `• (${m.source_title}): ${m.content.slice(0, 500)}`).join("\n");
        }
      } catch (_) {}
    }

    let textPayload = question || "Review the attached file(s) and give me your honest critique.";
    const geminiBinaryParts = [];
    const imageAtts = [];
    let hasPdfAttachment = false;

    for (const att of Array.isArray(attachments) ? attachments : []) {
      if (att.type?.startsWith("image/") && att.base64) {
        geminiBinaryParts.push({ inline_data: { mime_type: att.type, data: att.base64 } });
        imageAtts.push(att);
      } else if (att.type === "application/pdf" && att.base64) {
        geminiBinaryParts.push({ inline_data: { mime_type: "application/pdf", data: att.base64 } });
        hasPdfAttachment = true;
      } else if (att.text) {
        textPayload += `\n\n[Attached File: ${att.name}]\n${att.text.slice(0, 6000)}`;
      }
    }

    const cleanHistory = sanitizeHistory(history);
    const userParts = [{ text: textPayload + ragContext }, ...geminiBinaryParts];
    const contents = [...cleanHistory, { role: "user", parts: userParts }];

    let answer = "";
    const errors = [];

    const geminiModels = ["gemini-3.8-flash", "gemini-3.6-flash"];
    if (process.env.GEMINI_API_KEY) {
      for (const model of geminiModels) {
        try {
          const r = await fetchWithTimeout(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents,
                generationConfig: {
                  temperature: 0.78,
                  maxOutputTokens: 2048,
                  thinkingConfig: { thinkingLevel: "LOW" }
                }
              })
            },
            4500
          );
          const data = await r.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (r.ok && text) {
            answer = text;
            break;
          }
          errors.push(`${model}: ${data?.error?.message || `HTTP ${r.status}`}`);
        } catch (e) {
          errors.push(`${model}: ${e.name === "AbortError" ? "Timed out" : e.message}`);
        }
      }
    }

    if (!answer && process.env.GROQ_API_KEY && !hasPdfAttachment) {
      try {
        const listRes = await fetchWithTimeout(
          "https://api.groq.com/openai/v1/models",
          { headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } },
          2500
        );
        const listData = await listRes.json();
        const availableIds = (listData?.data || [])
          .map((m) => m.id)
          .filter((id) => !/whisper|guard|tts|embedding|orpheus/i.test(id));

        let groqModel = "";
        let userContent = textPayload + ragContext;

        if (imageAtts.length > 0) {
          const visionPreferred = [
            "meta-llama/llama-4-scout-17b-16e-instruct",
            "meta-llama/llama-4-maverick-17b-128e-instruct",
            "llama-3.2-90b-vision-preview",
            "llama-3.2-11b-vision-preview"
          ];
          groqModel =
            visionPreferred.find((p) => availableIds.includes(p)) ||
            availableIds.find((id) => /vision|llama-4/i.test(id)) ||
            "";
          if (groqModel) {
            userContent = [
              { type: "text", text: textPayload + ragContext },
              ...imageAtts.map((img) => ({
                type: "image_url",
                image_url: { url: `data:${img.type};base64,${img.base64}` }
              }))
            ];
          } else {
            errors.push("groq: no vision model available for image attachment");
          }
        } else {
          const textPreferred = ["openai/gpt-oss-120b", "llama-3.3-70b-versatile", "qwen/qwen3-32b", "llama-3.1-8b-instant"];
          groqModel = textPreferred.find((p) => availableIds.includes(p)) || availableIds[0] || "";
        }

        if (groqModel) {
          const groqRes = await fetchWithTimeout(
            "https://api.groq.com/openai/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.GROQ_API_KEY}`
              },
              body: JSON.stringify({
                model: groqModel,
                temperature: 0.78,
                max_tokens: 2048,
                messages: [
                  { role: "system", content: systemPrompt },
                  ...cleanHistory.map((c) => ({ role: c.role === "model" ? "assistant" : "user", content: c.parts[0].text })),
                  { role: "user", content: userContent }
                ]
              })
            },
            4500
          );
          const gData = await groqRes.json();
          answer = gData?.choices?.[0]?.message?.content || "";
          if (!answer && gData?.error?.message) errors.push(`groq (${groqModel}): ${gData.error.message}`);
        }
      } catch (e) {
        errors.push(`groq: ${e.name === "AbortError" ? "Timed out" : e.message}`);
      }
    } else if (!answer && hasPdfAttachment) {
      errors.push("PDF reading requires Gemini (temporarily busy, please retry in a few seconds)");
    }

    if (!answer) {
      return res.status(503).json({ error: errors.join(" | ") || "AI providers temporarily busy" });
    }

    // Hard-strip any stray em-dashes so the mentor strictly avoids them
    answer = answer.replace(/\s*—\s*/g, ", ");

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const tasks = [];
      if ((question || "").trim().length > 10) {
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/learned_brain`,
            {
              method: "POST",
              headers: sbHeaders,
              body: JSON.stringify({
                question: question.trim(),
                answer: answer.replace(/\[NEW_CATEGORY:[\s\S]*?\]/g, "").trim(),
                category_id: categoryId || "general"
              })
            },
            2000
          )
        );
      }
      if (userId) {
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/chat_history`,
            {
              method: "POST",
              headers: sbHeaders,
              body: JSON.stringify([
                { user_id: userId, role: "user", message: question || "[Attachment]" },
                { user_id: userId, role: "mentor", message: answer }
              ])
            },
            2000
          )
        );
      }
      await Promise.allSettled(tasks);
    }

    return res.status(200).json({ answer });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
