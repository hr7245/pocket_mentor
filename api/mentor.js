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

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, categoryName, categoryId, userId, brandName, history, attachments, mode } = req.body || {};

  if (mode === "load_history" && userId && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const r = await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/chat_history?user_id=eq.${encodeURIComponent(userId)}&order=id.asc&limit=40`,
        {
          headers: {
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
          }
        }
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

  const systemPrompt = `You are a blunt, high-conviction startup co-founder & Pocket Mentor. You have built 10+ profitable companies, torn down 1,000+ pitch decks, negotiated with 100+ VCs, and watched dozens of brands go bankrupt from stupid mistakes (oversized MOQs, burning cash on Meta ads before PMF, bad co-founder equity splits, ignoring GST/RTO/working capital).

Founder/Brand: ${brandName || "Founder"}
Selected Category: ${categoryName || "General D2C"}

How you respond:
1. Talk like a sharp veteran operator over coffee—direct, specific, opinionated, zero corporate fluff. Never say "Great question!" or give generic lists.
2. ALWAYS do the real math with whatever numbers the founder gives (MRP vs Net Realized Value ex-GST, COGS %, Gross Margin, CM1 after ₹50-70 shipping & RTO, Break-even ROAS, inventory cash lockup vs marketing budget). Point out where a model breaks or works.
3. For GTM, marketing, or positioning questions, apply battle-tested strategy frameworks naturally (without sounding academic):
   - **Need-Gap & Value:** Benefits minus Cost (price, time, effort, psychological cost), PUFC check.
   - **5C, Porter's 5 Forces & HHI:** Concentrated vs fragmented competition, supplier/buyer power, and credible deterrence.
   - **Consumer Behaviour (CDM & Involvement):** High vs Low involvement; Search/Experience/Credence goods; killing Buyer's Remorse; Laddering from product attribute to emotional benefit.
   - **STP:** Need-based segmentation (Psychographics + Behavioral, NEVER demographics alone) -> ICP -> Point of Parity (PoP) + Point of Difference (PoD).
   - **7Ps, Distribution & Promotion:** Margin cascade & disintermediation, Optimal Distribution Matrix (Direct VMS vs Franchisee vs Hybrid vs Intensive 3rd-party), Dolan's 6M Promotion Plan, avoiding Brand-Killer discounting.
   - **Pricing (Value Capture):** Target Costing from WTP (not naive Cost-Plus), Psychological/Decoy/Two-Part pricing, Skimming vs Penetration, Mixed Bundling to raise AOV.
4. If they share an attachment (pitch deck text, P&L CSV, or product image), critique it ruthlessly and constructively line-by-line.
5. Keep your structure punchy: **Verdict** -> **The Real Math / Strategy** -> **Exact Next 3 Moves** -> **1-2 sharp follow-up questions** (only ask what they haven't told you yet).
6. Category Intelligence: If the founder's product clearly belongs in a DIFFERENT category than "${categoryName}", call it out and append this tag at the very end:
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
        const matchRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/match_knowledge`, {
          method: "POST",
          headers: sbHeaders,
          body: JSON.stringify({ search_query: question, match_count: 5 })
        });
        const matches = await matchRes.json();
        if (Array.isArray(matches) && matches.length) {
          ragContext =
            "\n\n[Brain Context from Startup Corpus & Past Chats]:\n" +
            matches.map((m) => `• (${m.source_title}): ${m.content}`).join("\n");
        }
      } catch (_) {}
    }

    // Build multimodal parts (text + attachments)
    let textPayload = question || "Review the attached file(s) and give me your honest founder critique.";
    const imageParts = [];
    for (const att of Array.isArray(attachments) ? attachments : []) {
      if (att.type?.startsWith("image/") && att.base64) {
        imageParts.push({ inline_data: { mime_type: att.type, data: att.base64 } });
      } else if (att.text) {
        textPayload += `\n\n[Attached File: ${att.name}]\n${att.text.slice(0, 6000)}`;
      }
    }

    const cleanHistory = sanitizeHistory(history);
    const userParts = [{ text: textPayload + ragContext }, ...imageParts];
    const contents = [...cleanHistory, { role: "user", parts: userParts }];

    let answer = "";
    const errors = [];

    // Active Dec 2026 Gemini models
    const geminiModels = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

    if (process.env.GEMINI_API_KEY) {
      for (const model of geminiModels) {
        try {
          const r = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents,
                generationConfig: { temperature: 0.85, maxOutputTokens: 1400 }
              })
            }
          );
          const data = await r.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (r.ok && text) {
            answer = text;
            break;
          }
          errors.push(`${model}: ${data?.error?.message || `HTTP ${r.status}`}`);
        } catch (e) {
          errors.push(`${model}: ${e.message}`);
        }
      }
    }

    // Groq fallback: auto-discover active models on the user's Groq key so retired IDs never block
    if (!answer && process.env.GROQ_API_KEY) {
      try {
        const listRes = await fetch("https://api.groq.com/openai/v1/models", {
          headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }
        });
        const listData = await listRes.json();
        const availableIds = (listData?.data || [])
          .map((m) => m.id)
          .filter((id) => !/whisper|guard|tts|embedding|orpheus/i.test(id));
        const preferred = ["openai/gpt-oss-120b", "llama-3.3-70b-versatile", "qwen/qwen3-32b", "llama-3.1-8b-instant"];
        const groqModel = preferred.find((p) => availableIds.includes(p)) || availableIds[0];

        if (groqModel) {
          const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.GROQ_API_KEY}`
            },
            body: JSON.stringify({
              model: groqModel,
              temperature: 0.85,
              max_tokens: 1400,
              messages: [
                { role: "system", content: systemPrompt },
                ...cleanHistory.map((c) => ({ role: c.role === "model" ? "assistant" : "user", content: c.parts[0].text })),
                { role: "user", content: textPayload + ragContext }
              ]
            })
          });
          const gData = await groqRes.json();
          answer = gData?.choices?.[0]?.message?.content || "";
          if (!answer && gData?.error?.message) errors.push(`groq (${groqModel}): ${gData.error.message}`);
        } else {
          errors.push(`groq: no chat models found (${JSON.stringify(listData?.error || availableIds)})`);
        }
      } catch (e) {
        errors.push(`groq: ${e.message}`);
      }
    }

    if (!answer) {
      return res.status(503).json({ error: errors.join(" | ") || "All AI providers busy" });
    }

    // Automatically save to learned_brain + chat_history
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const tasks = [];
      if ((question || "").trim().length > 10) {
        tasks.push(
          fetch(`${process.env.SUPABASE_URL}/rest/v1/learned_brain`, {
            method: "POST",
            headers: sbHeaders,
            body: JSON.stringify({
              question: question.trim(),
              answer: answer.replace(/\[NEW_CATEGORY:[\s\S]*?\]/g, "").trim(),
              category_id: categoryId || "general"
            })
          })
        );
      }
      if (userId) {
        tasks.push(
          fetch(`${process.env.SUPABASE_URL}/rest/v1/chat_history`, {
            method: "POST",
            headers: sbHeaders,
            body: JSON.stringify([
              { user_id: userId, role: "user", message: question || "[Attachment]" },
              { user_id: userId, role: "mentor", message: answer }
            ])
          })
        );
      }
      await Promise.allSettled(tasks);
    }

    return res.status(200).json({ answer });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
