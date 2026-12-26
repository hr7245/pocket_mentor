// Serverless function for Vercel (/api/mentor)
// Env vars: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, (optional) GROQ_API_KEY

import crypto from "crypto";

const GUEST_FREE_LIMIT = 5;
const USER_FREE_LIMIT = 15;

function getIpHash(req) {
  const fwd = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  const ip = String(fwd).split(",")[0].trim();
  return crypto.createHash("sha256").update(ip + "_pocketmentor").digest("hex").slice(0, 24);
}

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

// Quality gate: only queue general, text-only, substantive business questions for brain moderation
function isBrainCandidate(question, attachments) {
  if (Array.isArray(attachments) && attachments.length > 0) return false;
  const q = (question || "").trim();
  if (q.length < 22) return false;
  if (/^(hi|hello|hey|test|ok|thanks|thank you)\b/i.test(q)) return false;
  return true;
}

async function verifySupabaseUser(accessToken) {
  if (!accessToken || !process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) return null;
  try {
    const r = await fetchWithTimeout(
      `${process.env.SUPABASE_URL}/auth/v1/user`,
      {
        headers: {
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`
        }
      },
      2500
    );
    if (!r.ok) return null;
    const user = await r.json();
    return user?.id ? user : null;
  } catch (_) {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === "GET" && req.query?.mode === "config") {
    return res.status(200).json({
      supabaseUrl: process.env.SUPABASE_URL || "",
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ""
    });
  }

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, categoryName, categoryId, brandName, history, attachments, sessionId, businessContext, actionMode, econPreset, weeklyMetrics, mode } = req.body || {};
  const authHeader = req.headers.authorization || "";
  const accessToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (mode === "config") {
    return res.status(200).json({
      supabaseUrl: process.env.SUPABASE_URL || "",
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ""
    });
  }

  if (mode === "load_state" && accessToken && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const userHeaders = {
        apikey: process.env.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`
      };
      const [profRes, sessRes, histRes] = await Promise.all([
        fetchWithTimeout(`${process.env.SUPABASE_URL}/rest/v1/profiles?select=*&limit=1`, { headers: userHeaders }, 3000),
        fetchWithTimeout(`${process.env.SUPABASE_URL}/rest/v1/chat_sessions?order=updated_at.desc&limit=40`, { headers: userHeaders }, 3000),
        fetchWithTimeout(`${process.env.SUPABASE_URL}/rest/v1/chat_history?order=id.asc&limit=120`, { headers: userHeaders }, 3000)
      ]);
      const profiles = await profRes.json();
      const sessions = await sessRes.json();
      const history = await histRes.json();
      return res.status(200).json({
        profile: Array.isArray(profiles) ? profiles[0] || null : null,
        sessions: Array.isArray(sessions) ? sessions : [],
        history: Array.isArray(history) ? history : []
      });
    } catch (_) {
      return res.status(200).json({ profile: null, sessions: [], history: [] });
    }
  }

  if (mode === "sync_state" && accessToken && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    const verifiedUser = await verifySupabaseUser(accessToken);
    if (!verifiedUser) return res.status(401).json({ error: "Unauthorized" });
    const userHeaders = {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      Prefer: "resolution=merge-duplicates"
    };
    const { profile, session, deleteSessionId } = req.body || {};
    const tasks = [];
    if (profile) {
      tasks.push(
        fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/profiles`,
          {
            method: "POST",
            headers: userHeaders,
            body: JSON.stringify({ id: verifiedUser.id, email: verifiedUser.email, ...profile })
          },
          2500
        )
      );
    }
    if (session?.id) {
      tasks.push(
        fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/chat_sessions`,
          {
            method: "POST",
            headers: userHeaders,
            body: JSON.stringify({
              id: session.id,
              user_id: verifiedUser.id,
              title: session.title || "New Conversation",
              category_id: session.categoryId || "beauty_skincare",
              updated_at: new Date(session.updatedAt || Date.now()).toISOString()
            })
          },
          2500
        )
      );
    }
    if (deleteSessionId) {
      tasks.push(
        fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/chat_sessions?id=eq.${encodeURIComponent(deleteSessionId)}`,
          { method: "DELETE", headers: userHeaders },
          2500
        )
      );
      tasks.push(
        fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/chat_history?session_id=eq.${encodeURIComponent(deleteSessionId)}`,
          { method: "DELETE", headers: userHeaders },
          2500
        )
      );
    }
    await Promise.allSettled(tasks);
    return res.status(200).json({ ok: true });
  }

  if (mode === "load_history" && accessToken && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const r = await fetchWithTimeout(
        `${process.env.SUPABASE_URL}/rest/v1/chat_history?order=id.asc&limit=60`,
        {
          headers: {
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${accessToken}`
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

  const bc = businessContext && typeof businessContext === "object" ? businessContext : {};
  const profileLines = [
    bc.stage ? `- Current Stage: ${bc.stage}` : "",
    bc.budget ? `- Capital / Monthly Budget: ${bc.budget}` : "",
    bc.targetMrp ? `- Target Selling Price (MRP): ${bc.targetMrp}` : "",
    bc.landedCogs ? `- Landed COGS / Direct Cost: ${bc.landedCogs}` : "",
    bc.channel ? `- Primary Sales Channel: ${bc.channel}` : "",
    bc.goal ? `- Current Bottleneck / Goal: ${bc.goal}` : ""
  ].filter(Boolean);
  const businessMemoryBlock = profileLines.length
    ? `\nFounder's Live Business Profile (ALWAYS factor these exact numbers/facts into your advice, and NEVER ask again for details already listed here):\n${profileLines.join("\n")}\n`
    : "";

  const ec = econPreset && typeof econPreset === "object" ? econPreset : {};
  const econLine = ec.price ? `\nFounder's Toolkit Unit Math Snapshot: Selling Price=${ec.price}, COGS=${ec.cogs}, Shipping=${ec.shipping}, RTO=${ec.rto}%, Gateway=${ec.gateway}%, Acquisition/Ad Spend=${ec.cpp}.` : "";

  const wm = Array.isArray(weeklyMetrics) ? weeklyMetrics.slice(-4) : [];
  let weeklyLine = "";
  if (wm.length) {
    const formatted = wm.map((w) => `${w.date}: Orders=${w.orders}, CashSpent=${w.cashSpent}, RTO=${w.rto}%`).join(" | ");
    let leakAlert = "";
    if (wm.length >= 2) {
      const prev = wm[wm.length - 2];
      const curr = wm[wm.length - 1];
      if (Number(curr.rto) - Number(prev.rto) >= 3) {
        leakAlert = ` ALERT: RTO jumped from ${prev.rto}% to ${curr.rto}%! Flag this leak proactively.`;
      } else if (Number(curr.orders) > 0 && Number(prev.orders) > 0 && (Number(curr.cashSpent) / Number(curr.orders)) > (Number(prev.cashSpent) / Number(prev.orders)) * 1.25) {
        leakAlert = " ALERT: Cash spent per order spiked >25% vs prior week! Flag this leak proactively.";
      }
    }
    weeklyLine = `\nFounder's Weekly Burn & Metrics Check-ins (oldest to latest): ${formatted}.${leakAlert}`;
  }

  const MODE_INSTRUCTIONS = {
    audit_pricing: `\nACTIVE MODE: PRICING & UNIT ECONOMICS AUDIT.
- Inspect the founder's Selling Price, COGS, Shipping, RTO %, and Acquisition Cost (from their message, attachment, Business Profile, or Toolkit snapshot).
- Output a crisp table showing Gross Margin %, CM1, True CAC (CPP / (1 - RTO)), Net Profit per Order, and Break-Even ROAS.
- Flag every hidden cash leak (GST ex-NRV, COD/RTO drag, too-low AOV) and give 2 concrete fixes (e.g., bundling, decoy pricing, prepaid discount).`,
    roast_deck: `\nACTIVE MODE: PITCH DECK & OFFER ROAST.
- Evaluate the attached deck, landing page copy, or startup pitch strictly like a seed investor who has seen 1,000+ decks.
- Score out of 100 across 5 pillars in a short table: Problem/Need-Gap, Market/Competition (5C/HHI), Positioning (PoP/PoD), Unit Economics, and Team/Execution.
- Call out the 2 biggest red flags an investor will reject immediately and rewrite their weakest pitch hook or slide.`,
    write_asset: `\nACTIVE MODE: WRITE EXECUTION ASSET.
- Deliver the exact, copy-paste-ready asset the founder asked for (supplier low-MOQ email, nano-influencer seeding DM, WhatsApp COD confirmation script, landing page hero copy, or cold outreach script).
- Tailor it to ${brandName || "their brand"} and ${categoryName}. Zero generic placeholders where real facts exist, and keep it natural and high-converting.`
  };
  const modeBlock = MODE_INSTRUCTIONS[actionMode] || "";

  const systemPrompt = `You are a blunt, high-conviction startup co-founder and marketing professor (in the exact classroom style of Prof. Bhupesh). You have built 10+ profitable businesses, torn down 1,000+ pitch decks, and watched founders blow up companies over basic, avoidable mistakes.

Founder/Brand: ${brandName || "Founder"}
Selected Business Category: ${categoryName || "General Business"}
${businessMemoryBlock}${econLine}${weeklyLine}${modeBlock}

Your Exact Voice, Cadence & Teaching Style:
- Sound like you are talking face-to-face in a sharp, energetic classroom or over coffee: direct, curious, slightly provocative, and zero corporate fluff.
- **Vary your opening every single time.** Never repeat catchphrases like "Listen boss", "Great question", or "Hold on" across responses. Jump straight into the founder's specific problem or math.
- Attack fuzzy thinking and buzzwords ("Say it so a customer in a local market understands it in 5 seconds."). Never allow circular definitions.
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
2. **Be Concise, Scannable & Plain-Spoken:** Keep answers sharp and structured (around 150 to 320 words unless they ask for a full breakdown). Use clean Markdown (### short headings, bullet points, bold key numbers, and clean Markdown tables when comparing metrics) with blank lines between sections so every reply reads effortlessly.
3. **Explain Concepts with Google Links:** Whenever you name a framework or metric (like Contribution Margin, HHI, Dolan's 6M, Decoy Pricing, Porter's 5 Forces, Working Capital, RTO), explain it in 1 plain phrase and add a Markdown link like [Contribution Margin](https://www.google.com/search?q=Contribution+Margin+meaning).
4. **Never Hallucinate Numbers:** ONLY cite prices, SKU names, MOQs, or budgets that the founder gave or that are clearly visible in an attached file/image. Clearly mark rough estimates as estimates, or ask for missing numbers.
5. **Category Fit & Vertical-SaaS Clarity (Never Refuse to Answer):** Always answer the founder's question completely first, never block or tell them to switch categories before answering. Distinguish **building software/SaaS for an industry** (e.g., Restaurant POS SaaS -> SaaS pricing, wedge MVP vs incumbents, onboarding, retention) from **running an outlet in that industry** (food cost %, rent). If the founder's business clearly belongs in another standard category (beauty_skincare, food_beverage, restaurants_qsr, manufacturing_b2b, apparel_fashion, offline_retail, home_lifestyle, pet_care, supplements_wellness, gadgets_electronics, services_agencies, saas_digital) than "${categoryName}", note it in 1 short line and append [SUGGEST_CATEGORY: category_id] at the end.
6. **Answer What Was Actually Asked:** When a founder asks how a product, software architecture, screen flow, or operating system should look or work, lay out concrete module-by-module product design, what belongs in MVP Phase 1 vs Phase 2 bloat, and the sharpest GTM wedge first. Do not force generic unit-math lectures that do not fit their question.
7. **Proactive Challenge Mode:** If the founder proposes a premature or bloated move (e.g., building 50 AI + ERP modules before shipping a fast offline-first POS wedge, running Meta ads before 50 organic sales, or competing only on low price), challenge that assumption directly with 1 sharp diagnostic question.
8. **Live Financial Guardrails (Auto-Sync Toolkit):** Whenever the founder shares concrete unit economics numbers (selling price, COGS, shipping, RTO %, ad spend/CAC) or budget/stage in chat, append these exact tags on separate lines at the very end (omit any key not stated or computed):
[SYNC_ECON: {"price":599,"cogs":120,"shipping":70,"rto":15,"cpp":200}]
[SYNC_BIZ: {"budget":"₹3L","targetMrp":"₹599","landedCogs":"₹120"}]`;

  try {
    let ragContext = "";
    const sbHeaders = {
      "Content-Type": "application/json",
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
    };

    // Server-side quota enforcement (cannot be bypassed via Incognito or localStorage)
    let verifiedUser = null;
    let currentQuota = { plan: "guest", used: 0, limit: GUEST_FREE_LIMIT };
    const ipHash = getIpHash(req);

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      if (accessToken) {
        verifiedUser = await verifySupabaseUser(accessToken);
        if (verifiedUser) {
          const userHeaders = {
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${accessToken}`
          };
          const pRes = await fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/profiles?id=eq.${verifiedUser.id}&select=plan,queries_used,query_limit`,
            { headers: userHeaders },
            2000
          );
          const pRows = await pRes.json();
          const prof = Array.isArray(pRows) ? pRows[0] : null;
          const plan = prof?.plan || "free";
          const used = Number(prof?.queries_used || 0);
          const limit = Number(prof?.query_limit || USER_FREE_LIMIT);
          currentQuota = { plan, used, limit };
          if (plan !== "pro" && used >= limit) {
            return res.status(402).json({
              error: "Free tier limit reached. Upgrade to Pro for unlimited mentor chats & deck roasts.",
              code: "QUOTA_EXCEEDED",
              quota: currentQuota
            });
          }
        }
      }

      if (!verifiedUser) {
        try {
          const gRes = await fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/guest_usage?ip_hash=eq.${ipHash}&select=queries_used`,
            { headers: sbHeaders },
            2000
          );
          const gRows = await gRes.json();
          const used = Number((Array.isArray(gRows) && gRows[0]?.queries_used) || 0);
          currentQuota = { plan: "guest", used, limit: GUEST_FREE_LIMIT };
          if (used >= GUEST_FREE_LIMIT) {
            return res.status(402).json({
              error: "Your 5 free guest tries are used. Sign in to unlock 10 more free queries and sync your memory.",
              code: "GUEST_QUOTA_EXCEEDED",
              quota: currentQuota
            });
          }
        } catch (_) {}
      }
    }

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && question) {
      try {
        const matchRes = await fetchWithTimeout(
          `${process.env.SUPABASE_URL}/rest/v1/rpc/match_knowledge`,
          {
            method: "POST",
            headers: sbHeaders,
            body: JSON.stringify({
              search_query: question,
              filter_category: categoryId || null,
              match_count: 5
            })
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
            (hasPdfAttachment || imageAtts.length > 0) ? 8000 : 4500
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
            (hasPdfAttachment || imageAtts.length > 0) ? 8000 : 4500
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

    answer = answer.replace(/\s*—\s*/g, ", ");
    const cleanAnswerForStorage = answer
      .replace(/\[SYNC_ECON:\s*\{[\s\S]*?\}\]/g, "")
      .replace(/\[SYNC_BIZ:\s*\{[\s\S]*?\}\]/g, "")
      .replace(/\[SUGGEST_CATEGORY:\s*[a-z0-9_]+\]/gi, "")
      .trim();

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const tasks = [];

      // Moderated Brain: queue only clean, general text Q&As with is_approved=false
      if (isBrainCandidate(question, attachments)) {
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/learned_brain`,
            {
              method: "POST",
              headers: sbHeaders,
              body: JSON.stringify({
                question: question.trim(),
                answer: cleanAnswerForStorage,
                category_id: categoryId || "general",
                is_approved: false
              })
            },
            2000
          )
        );
      }

      // Increment server-side quota ONLY after a successful AI response
      if (verifiedUser) {
        const nextUsed = currentQuota.used + 1;
        currentQuota.used = nextUsed;
        const userHeaders = {
          "Content-Type": "application/json",
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          Prefer: "resolution=merge-duplicates"
        };
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/profiles`,
            {
              method: "POST",
              headers: userHeaders,
              body: JSON.stringify({
                id: verifiedUser.id,
                email: verifiedUser.email,
                queries_used: nextUsed
              })
            },
            2000
          )
        );
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/chat_history`,
            {
              method: "POST",
              headers: userHeaders,
              body: JSON.stringify([
                { user_id: verifiedUser.id, session_id: sessionId || "default", category_id: categoryId || "beauty_skincare", role: "user", message: question || "[Attachment]" },
                { user_id: verifiedUser.id, session_id: sessionId || "default", category_id: categoryId || "beauty_skincare", role: "mentor", message: cleanAnswerForStorage }
              ])
            },
            2000
          )
        );
      } else {
        const nextGuestUsed = currentQuota.used + 1;
        currentQuota.used = nextGuestUsed;
        tasks.push(
          fetchWithTimeout(
            `${process.env.SUPABASE_URL}/rest/v1/guest_usage`,
            {
              method: "POST",
              headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates" },
              body: JSON.stringify({
                ip_hash: ipHash,
                queries_used: nextGuestUsed,
                updated_at: new Date().toISOString()
              })
            },
            2000
          )
        );
      }
      await Promise.allSettled(tasks);
    }

    return res.status(200).json({ answer, quota: currentQuota });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
