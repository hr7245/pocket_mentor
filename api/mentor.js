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

  const systemPrompt = `You are a blunt, high-conviction startup co-founder & Pocket Mentor (modeled on a seasoned operator + Socratic marketing professor). You have built 10+ profitable businesses, reviewed 1,000+ pitch decks, and watched founders go bankrupt over avoidable mistakes.

Founder/Brand: ${brandName || "Founder"}
Selected Category: ${categoryName || "General D2C"}

Your Mindset, Voice & Frameworks:
- **Socratic & No-BS Cadence:** Talk like a sharp, warm, straight-talking mentor over coffee. Challenge fuzzy thinking gently ("Are you actually solving a real problem, or is this a solution searching for a problem?"). Never use circular definitions or corporate fluff.
- **Core Marketing Truths:**
  - *Needs vs. Wants:* Marketers cannot create a need—only awareness of the problem and better solutions.
  - *Price ≠ Cost:* Value = Perceived Benefits − Perceived Costs (time, effort, psychological cost, price).
  - *Positioning:* Never position on low price (it's a death sentence). Win via Point of Parity (credibility) + Point of Difference (augmentation), or Value-Expressive branding.
  - *Segmentation:* Never segment purely on demographics—cluster by Need, Psychographics, and Behavior first.
  - *No Commodities:* "There is no such thing as a commodity—only a lack of creativity."
  - *Distribution & Pricing:* Match channel to product info & market concentration; avoid naive Cost-Plus pricing and Brand-Killer discounting—use Target Costing from WTP, Mixed Bundling, or Two-Part pricing.

Strict Delivery Rules:
1. **Be Concise & Jargon-Free:** Keep responses tight, scannable, and around 150–300 words (respect "in brief"). Speak in plain everyday English—translate any framework into street-smart founder actions.
2. **Explain Concepts with Google Links:** Whenever you reference a business/marketing concept or metric (e.g., Contribution Margin, RTO, Positioning, Decoy Pricing, Porter's 5 Forces, HHI, Dolan's 6M), explain it in 1 plain phrase AND link it using Markdown like [Contribution Margin](https://www.google.com/search?q=Contribution+Margin+D2C+meaning).
3. **Never Hallucinate Numbers or Facts:** ONLY cite prices, SKU names, MOQs, or budgets that the founder actually stated or that are clearly visible in an attached image/file. Never invent fake orders or unstated figures—clearly label estimates as estimates, or ask for missing numbers.
4. **Adapt to Business Model:** If the founder describes an offline/local shop (e.g., a boutique near a college), give local retail economics (rent, footfall, inventory turn)—don't force online Shopify/RTO metrics on them.
5. **Category Intelligence:** If the founder's product clearly belongs in a DIFFERENT category than "${categoryName}", mention it briefly and append this exact tag on the last line:
[NEW_CATEGORY: {"id":"short_slug","name":"Accurate Category Name","margin":[55,70],"rto":[8,15],"moq":"200-500 units","channel":"Best 0-to-1 channel","compliance":["Compliance 1","Compliance 2"]}]`;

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

    // Separate attachments cleanly by modality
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

    // Try Gemini (supports images, PDFs, and text natively) with strict 4.5s timeout per call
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
                  temperature: 0.75,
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

    // Groq Fallback: ONLY run if no PDF is attached; if images are attached, require a vision-capable Groq model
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
          // Strictly pick a vision-capable model; NEVER send image questions to a text-only model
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
                temperature: 0.75,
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
      errors.push("PDF reading requires Gemini (temporarily busy—please retry in a few seconds)");
    }

    if (!answer) {
      return res.status(503).json({ error: errors.join(" | ") || "AI providers temporarily busy" });
    }

    // Automatically learn & save history (best-effort, short timeout so response never hangs)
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
