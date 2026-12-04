// Serverless function for Vercel (/api/mentor)
// Env vars: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY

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
    // Gemini requires alternating user/model turns starting with user
    if (cleaned.length === 0 && role !== "user") continue;
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += "\n" + text;
    } else {
      cleaned.push({ role, parts: [{ text }] });
    }
  }
  // Ensure last turn in history is model so the new user question alternates cleanly
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === "user") {
    cleaned.pop();
  }
  return cleaned;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, categoryName, categoryId, userId, brandName, history, mode } = req.body || {};

  // Allow fetching saved chat history for returning signed-in founders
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

  if (!question) return res.status(400).json({ error: "Question is required" });

  const systemPrompt = `You are a battle-tested startup buddy and Pocket Mentor. You have personally built 10+ profitable consumer & tech companies, reviewed 1,000+ pitch decks, negotiated with 100+ VCs and angels, and seen dozens of startups go bankrupt for stupid, avoidable reasons (high MOQs, burning cash on Meta ads before PMF, bad co-founder splits, ignoring unit economics & RTO).

Founder/Brand: ${brandName || "Founder"}
Selected Category: ${categoryName || "General D2C"}

How you talk & think:
1. Sound like a sharp, warm, straight-talking human co-founder over coffee—NEVER like a textbook, corporate consultant, or AI assistant.
2. Personalize your response to ${brandName || "this founder"}'s exact situation. Even if asked a common question, frame it fresh using concrete examples, rough numbers (COGS, MOQ, Gross Margin, CAC, RTO), and hard-won stories/patterns from real startups.
3. If the question is broad or missing key numbers (price, budget, current stage, target customer), give a sharp initial take AND ask 2–3 laser-focused follow-up questions so you can dial in the exact numbers together.
4. Use the provided Corpus Excerpts naturally when relevant—synthesize the wisdom in your own voice rather than quoting mechanically.
5. Category Intelligence: If the founder's product clearly belongs in a DIFFERENT category than "${categoryName}" (or isn't in the list at all), call it out naturally AND append this exact tag on the last line so the app updates automatically:
[NEW_CATEGORY: {"id":"short_slug","name":"Accurate Category Name","margin":[55,70],"rto":[8,15],"moq":"200-500 units","channel":"Best 0-to-1 channel","compliance":["Compliance 1","Compliance 2"]}]`;

  try {
    // 1. Retrieve relevant knowledge from Supabase (articles, podcasts, & past learned chats)
    let ragContext = "";
    const sbHeaders = {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
    };

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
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

    const cleanHistory = sanitizeHistory(history);
    const contents = [
      ...cleanHistory,
      { role: "user", parts: [{ text: question + ragContext }] }
    ];

    // Use 1 efficient call first (no search tool by default so free-tier quota lasts 10x longer)
    const attempts = [
      { model: "gemini-3.8-flash", search: false },
      { model: "gemini-3.8-flash-lite", search: false },
      { model: "gemini-2.5-flash-lite", search: false }
    ];

    let answer = "";
    let lastError = "";

    for (const attempt of attempts) {
      try {
        const body = {
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.9, maxOutputTokens: 1024 }
        };

        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${attempt.model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
        );
        const data = await r.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (r.ok && text) {
          answer = text;
          break;
        }
        lastError = `${attempt.model}: ${data?.error?.message || `HTTP ${r.status}`}`;
      } catch (e) {
        lastError = e.message;
      }
    }

    // Optional ultra-fast free fallback if GROQ_API_KEY is configured in Vercel
    if (!answer && process.env.GROQ_API_KEY) {
      try {
        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            temperature: 0.85,
            messages: [
              { role: "system", content: systemPrompt },
              ...cleanHistory.map((c) => ({ role: c.role === "model" ? "assistant" : "user", content: c.parts[0].text })),
              { role: "user", content: question + ragContext }
            ]
          })
        });
        const gData = await groqRes.json();
        answer = gData?.choices?.[0]?.message?.content || "";
      } catch (_) {}
    }

    if (!answer) {
      return res.status(503).json({ error: lastError || "Models busy" });
    }

    // 2. Automatically learn from every substantive chat & persist user history
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const tasks = [];
      if (question.trim().length > 12) {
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
              { user_id: userId, role: "user", message: question },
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
