const DEFAULT_CATEGORIES = [
  {
    id: "beauty_skincare",
    name: "Beauty, Skincare & Personal Care",
    margin: [60, 75],
    rto: [8, 15],
    moq: "200-500 units",
    channel: "Nano-influencer seeding + before/after UGC",
    compliance: [
      "Cosmetic manufacturing/import license",
      "Full ingredient list & batch/expiry labeling",
      "Patch-test / dermatological safety disclaimer"
    ]
  },
  {
    id: "food_beverage",
    name: "Packaged Food, Beverages & Snacks",
    margin: [50, 65],
    rto: [5, 12],
    moq: "300-500 units",
    channel: "Local pop-ups, tasting samples + WhatsApp reorder loops",
    compliance: [
      "Food safety registration (FSSAI / FDA)",
      "Nutritional facts, allergens & shelf-life testing",
      "Tamper-evident food-grade packaging"
    ]
  },
  {
    id: "restaurants_qsr",
    name: "Restaurants, Cafes & QSR",
    margin: [60, 72],
    rto: [2, 6],
    moq: "50-100 daily covers (target payback < 18 mo)",
    channel: "High-footfall site selection + hyperlocal sampling & Zomato/Swiggy",
    compliance: [
      "FSSAI food license & municipal health trade license",
      "Fire safety NOC & GST registration",
      "Food waste / hygiene SOPs"
    ]
  },
  {
    id: "manufacturing_b2b",
    name: "Manufacturing & Industrial Goods",
    margin: [28, 45],
    rto: [1, 5],
    moq: "Pilot batch / anchor B2B PO first",
    channel: "Direct B2B outreach + distributor / stockist contracts",
    compliance: [
      "Factory/MSME registration & pollution clearance",
      "BIS / ISO quality standards & GST input credit",
      "Working capital & 30-60 day credit terms check"
    ]
  },
  {
    id: "apparel_fashion",
    name: "Apparel, Footwear & Fashion",
    margin: [55, 70],
    rto: [18, 28],
    moq: "50-150 units per size/color",
    channel: "Founder styling Reels/TikToks + micro-creator try-on hauls",
    compliance: [
      "Wash-care & fabric composition labels",
      "Clear size chart with model measurements"
    ]
  },
  {
    id: "offline_retail",
    name: "Offline Retail & Boutiques",
    margin: [50, 65],
    rto: [2, 8],
    moq: "Curated 20-30 hero SKUs (low dead stock)",
    channel: "Neighborhood footfall + Instagram/WhatsApp local discovery",
    compliance: [
      "Shop & Establishment Act license",
      "GST registration & clear exchange policy"
    ]
  },
  {
    id: "home_lifestyle",
    name: "Home, Kitchen & Lifestyle",
    margin: [55, 68],
    rto: [8, 15],
    moq: "100-300 units",
    channel: "Aesthetic unboxing videos + Pinterest/Instagram Reels",
    compliance: [
      "Drop-test packaging for fragile items",
      "Material safety (BPA-free / food-safe if kitchenware)"
    ]
  },
  {
    id: "supplements_wellness",
    name: "Health, Wellness & Supplements",
    margin: [65, 80],
    rto: [8, 15],
    moq: "300-500 units",
    channel: "Educational content + 30/60-day replenishment",
    compliance: [
      "Nutraceutical / FSSAI / FDA compliance",
      "Lab-tested COA (Certificate of Analysis) per batch",
      "Avoid illegal medical/cure claims in ads"
    ]
  },
  {
    id: "pet_care",
    name: "Pet Care & Supplies",
    margin: [55, 70],
    rto: [6, 12],
    moq: "200-400 units",
    channel: "Pet-parent communities + cute UGC challenges",
    compliance: [
      "Pet food/supplement safety & ingredient disclosure",
      "Non-toxic material certification for toys"
    ]
  },
  {
    id: "gadgets_electronics",
    name: "Consumer Gadgets & Accessories",
    margin: [45, 60],
    rto: [10, 18],
    moq: "100-300 units",
    channel: "Tech/desk-setup Shorts + problem-solving demos",
    compliance: [
      "Safety certifications (BIS / CE / FCC / RoHS)",
      "Clear 6-12 month warranty & replacement policy"
    ]
  },
  {
    id: "services_agencies",
    name: "Services, Clinics & Agencies",
    margin: [60, 80],
    rto: [0, 5],
    moq: "Standardize SOPs before hiring",
    channel: "Referrals, founder case studies & LinkedIn outbound",
    compliance: [
      "Service SLA contracts & GST invoicing",
      "Staff SOPs to control variability & quality"
    ]
  },
  {
    id: "saas_digital",
    name: "Software, SaaS & Digital Products",
    margin: [75, 90],
    rto: [0, 5],
    moq: "Validate with 10 paying pilots first",
    channel: "Product-led demos, founder content & direct outreach",
    compliance: [
      "Privacy policy, terms & GST/payment gateway",
      "Data security & refund policy"
    ]
  }
];

const STAGES = {
  0: [
    "Do NOT rent an expensive space, hire an agency, or burn money on ads on Day 1.",
    "Split budget carefully: keep at least 30% as an emergency working-capital buffer.",
    "Start with 1 to 3 hero offerings only (avoid locking cash in 10+ SKUs).",
    "If partnering with a co-founder, run a 30-day test sprint + 4-year vesting (1-year cliff).",
    "Check trademark, domain, and handle availability before printing packaging."
  ],
  1: [
    "Talk to 20+ real target buyers (never friends/family) before locking your offer.",
    "Negotiate low MOQs (200-500 units) or pilot batches by paying raw materials upfront.",
    "Verify your Gross Margin target using the Unit Economics calculator.",
    "While waiting for stock/setup: build a waitlist and film behind-the-scenes clips.",
    "Line up 50 micro-creators or local partners ready for launch week."
  ],
  2: [
    "Handle your first 50 to 100 orders personally so you hear every customer objection.",
    "Confirm COD orders via WhatsApp/SMS to cut return losses.",
    "Seed 50 niche creators or run hyperlocal trials before spending on paid ads.",
    "Set up 3 automated flows: Abandoned Cart, Post-Purchase Care, Replenishment.",
    "Add a referral or review nudge inside every order or bill."
  ],
  3: [
    "Only scale paid ads after 50 to 100+ organic sales and positive CM1.",
    "Hire part-time or freelancers first with paid test tasks and clear SOPs.",
    "Track 5 numbers weekly: Revenue, CM1/CM2, True CAC, Repeat Rate, Cash Cycle.",
    "Build your 10-slide Pitch Deck only when you know why capital accelerates proven traction."
  ]
};

// Use the 12 clean standard categories
localStorage.removeItem("d2c_custom_categories");
const CATEGORIES = [...DEFAULT_CATEGORIES];

let sbClient = null;
let sbSession = null;
let currentUser = null;
const userKey = (suffix) => `${currentUser ? currentUser.id : "guest"}_${suffix}`;

let currentCat = CATEGORIES[0];
let currentStage = 0;
let currentMode = "chat";
let completed = JSON.parse(localStorage.getItem(userKey("completed")) || "{}");
let weeklyMetrics = JSON.parse(localStorage.getItem(userKey("weekly")) || "[]");
let sessions = [];
let activeSessionId = null;
let pendingAttachments = [];

let sbAuthInitPromise = null;
let sbAuthInitError = "";

async function initSupabaseAuth() {
  if (sbAuthInitPromise) return sbAuthInitPromise;
  sbAuthInitPromise = (async () => {
    try {
      sbAuthInitError = "";
      const r = await fetch("/api/mentor?mode=config");
      if (!r.ok) {
        sbAuthInitError = `Auth config unavailable (HTTP ${r.status}).`;
        return null;
      }
      const { supabaseUrl, supabaseAnonKey } = await r.json();
      if (!supabaseUrl || !supabaseAnonKey) {
        sbAuthInitError = "Supabase environment keys are missing.";
        return null;
      }
      if (!window.supabase?.createClient) {
        sbAuthInitError = "Auth SDK failed to load. Check internet/ad-blocker and refresh.";
        return null;
      }

      sbClient = window.supabase.createClient(supabaseUrl, supabaseAnonKey);
      const { data } = await sbClient.auth.getSession();
      await applyAuthSession(data?.session || null);

      sbClient.auth.onAuthStateChange(async (_event, session) => {
        await applyAuthSession(session || null);
      });
      return sbClient;
    } catch (err) {
      sbAuthInitError = err?.message || "Failed to initialize authentication.";
      return null;
    }
  })();
  return sbAuthInitPromise;
}

async function ensureSupabaseClient() {
  if (sbClient) return sbClient;
  sbAuthInitPromise = null;
  return await initSupabaseAuth();
}

async function applyAuthSession(session) {
  sbSession = session;
  if (session?.user) {
    const brand =
      session.user.user_metadata?.brand_name ||
      localStorage.getItem("d2c_pending_brand") ||
      session.user.user_metadata?.full_name ||
      session.user.email?.split("@")[0] ||
      "Founder";
    currentUser = { id: session.user.id, email: session.user.email, brand };
    localStorage.removeItem("d2c_pending_brand");
    completed = JSON.parse(localStorage.getItem(userKey("completed")) || "{}");
    weeklyMetrics = JSON.parse(localStorage.getItem(userKey("weekly")) || "[]");
    loadLocalBizProfile();
    loadSessions();
    await syncHistoryFromSupabase();
    pushSyncState({ profile: { brand_name: currentUser.brand, category_id: currentCat.id } });
  } else {
    currentUser = null;
    completed = JSON.parse(localStorage.getItem(userKey("completed")) || "{}");
    weeklyMetrics = JSON.parse(localStorage.getItem(userKey("weekly")) || "[]");
    loadLocalBizProfile();
    loadSessions();
  }
  renderAuth();
  renderStage();
  renderWeeklyMetrics();
  renderSessions();
  renderChat();
}

let econSyncTimer = null;
let bizSyncTimer = null;

function getBizProfile() {
  return {
    stage: document.getElementById("bizStage")?.value || "",
    budget: document.getElementById("bizBudget")?.value.trim() || "",
    targetMrp: document.getElementById("bizMrp")?.value.trim() || "",
    landedCogs: document.getElementById("bizCogs")?.value.trim() || "",
    channel: document.getElementById("bizChannel")?.value || "",
    goal: document.getElementById("bizGoal")?.value.trim() || ""
  };
}

function updateBizPill() {
  const pill = document.getElementById("profilePillText");
  const badge = document.getElementById("bizStatusBadge");
  const biz = getBizProfile();
  const hasData = [biz.budget, biz.targetMrp, biz.landedCogs, biz.stage, biz.channel, biz.goal].some(Boolean);
  if (pill) pill.textContent = "MEMORY";
  if (badge) badge.textContent = hasData ? "Memory Active" : "Empty";
}

function applyBizProfile(biz) {
  const data = biz && typeof biz === "object" ? biz : {};
  if (document.getElementById("bizStage")) document.getElementById("bizStage").value = data.stage || "";
  if (document.getElementById("bizBudget")) document.getElementById("bizBudget").value = data.budget || "";
  if (document.getElementById("bizMrp")) document.getElementById("bizMrp").value = data.targetMrp || "";
  if (document.getElementById("bizCogs")) document.getElementById("bizCogs").value = data.landedCogs || "";
  if (document.getElementById("bizChannel")) document.getElementById("bizChannel").value = data.channel || "";
  if (document.getElementById("bizGoal")) document.getElementById("bizGoal").value = data.goal || "";
  updateBizPill();
}

function loadLocalBizProfile() {
  const saved = JSON.parse(localStorage.getItem(userKey("biz")) || "{}");
  applyBizProfile(saved);
}

function renderWeeklyMetrics() {
  const list = document.getElementById("weeklyList");
  const badge = document.getElementById("weeklyAlertBadge");
  if (!list || !badge) return;

  if (!weeklyMetrics.length) {
    badge.textContent = "No logs yet";
    badge.className = "badge";
    list.innerHTML = "";
    return;
  }

  // Proactive leak detection on latest vs previous week
  badge.textContent = `${weeklyMetrics.length} wk logged`;
  badge.className = "badge good";
  if (weeklyMetrics.length >= 2) {
    const prev = weeklyMetrics[weeklyMetrics.length - 2];
    const curr = weeklyMetrics[weeklyMetrics.length - 1];
    const rtoJump = Number(curr.rto) - Number(prev.rto);
    const prevCpo = prev.orders > 0 ? prev.cashSpent / prev.orders : 0;
    const currCpo = curr.orders > 0 ? curr.cashSpent / curr.orders : 0;
    if (rtoJump >= 3) {
      badge.textContent = `RTO +${rtoJump.toFixed(1)}% Spike`;
      badge.className = "badge bad";
    } else if (prevCpo > 0 && currCpo > prevCpo * 1.25) {
      badge.textContent = "Spend/Order +25%";
      badge.className = "badge warn";
    }
  }

  list.innerHTML = [...weeklyMetrics]
    .reverse()
    .slice(0, 6)
    .map((w, revIdx) => {
      const idx = weeklyMetrics.length - 1 - revIdx;
      const cpo = w.orders > 0 ? Math.round(w.cashSpent / w.orders) : 0;
      return `<div class="weekly-item">
        <span>${w.date} · ${w.orders} ord · ₹${w.cashSpent} (₹${cpo}/ord) · ${w.rto}% RTO</span>
        <button type="button" onclick="deleteWeeklyLog(${idx})" title="Remove">✕</button>
      </div>`;
    })
    .join("");
}

window.deleteWeeklyLog = (idx) => {
  weeklyMetrics.splice(idx, 1);
  localStorage.setItem(userKey("weekly"), JSON.stringify(weeklyMetrics));
  pushSyncState({ profile: { weekly_metrics: weeklyMetrics } });
  renderWeeklyMetrics();
};

function getEconValues() {
  return {
    price: document.getElementById("price").value,
    cogs: document.getElementById("cogs").value,
    shipping: document.getElementById("shipping").value,
    rto: document.getElementById("rto").value,
    gateway: document.getElementById("gateway").value,
    cpp: document.getElementById("cpp").value
  };
}

function applyEconValues(econ) {
  if (!econ || typeof econ !== "object") return;
  ["price", "cogs", "shipping", "rto", "gateway", "cpp"].forEach((k) => {
    if (econ[k] !== undefined && econ[k] !== null) {
      document.getElementById(k).value = econ[k];
    }
  });
  calcEcon();
}

async function pushSyncState(payload) {
  if (!sbSession?.access_token) return;
  try {
    await fetch("/api/mentor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sbSession.access_token}`
      },
      body: JSON.stringify({ mode: "sync_state", ...payload })
    });
  } catch (_) {}
}

async function syncHistoryFromSupabase() {
  if (!sbSession?.access_token) return;
  try {
    const r = await fetch("/api/mentor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sbSession.access_token}`
      },
      body: JSON.stringify({ mode: "load_state" })
    });
    if (!r.ok) return;
    const d = await r.json();

    if (d.profile) {
      if (d.profile.completed_stages && typeof d.profile.completed_stages === "object") {
        completed = d.profile.completed_stages;
        localStorage.setItem(userKey("completed"), JSON.stringify(completed));
      }
      if (d.profile.econ_preset && Object.keys(d.profile.econ_preset).length) {
        localStorage.setItem(userKey("econ"), JSON.stringify(d.profile.econ_preset));
        applyEconValues(d.profile.econ_preset);
      }
      if (d.profile.business_context && Object.keys(d.profile.business_context).length) {
        localStorage.setItem(userKey("biz"), JSON.stringify(d.profile.business_context));
        applyBizProfile(d.profile.business_context);
      }
      if (Array.isArray(d.profile.weekly_metrics)) {
        weeklyMetrics = d.profile.weekly_metrics;
        localStorage.setItem(userKey("weekly"), JSON.stringify(weeklyMetrics));
        renderWeeklyMetrics();
      }
      if (d.profile.plan) {
        updateTriesPill({
          plan: d.profile.plan,
          used: Number(d.profile.queries_used || 0),
          limit: Number(d.profile.query_limit || 15)
        });
      }
      if (d.profile.category_id) {
        setCategory(d.profile.category_id, false);
      }
    }

    const msgBySession = new Map();
    for (const row of Array.isArray(d.history) ? d.history : []) {
      const sid = row.session_id || "default";
      if (!msgBySession.has(sid)) msgBySession.set(sid, []);
      msgBySession.get(sid).push({ role: row.role, text: row.message });
    }

    if (Array.isArray(d.sessions) && d.sessions.length) {
      sessions = d.sessions.map((s) => ({
        id: s.id,
        title: s.title || "Saved Session",
        categoryId: s.category_id || currentCat.id,
        updatedAt: new Date(s.updated_at || Date.now()).getTime(),
        messages: msgBySession.get(s.id) || []
      }));
      activeSessionId = sessions[0].id;
      const cat = CATEGORIES.find((c) => c.id === sessions[0].categoryId);
      if (cat) setCategory(cat.id, false);
      saveSessions();
    } else if (msgBySession.size) {
      sessions = [...msgBySession.entries()].map(([sid, msgs]) => {
        const firstU = msgs.find((m) => m.role === "user");
        return {
          id: sid,
          title: (firstU?.text || "Saved Session").slice(0, 42),
          categoryId: currentCat.id,
          updatedAt: Date.now(),
          messages: msgs
        };
      }).reverse();
      activeSessionId = sessions[0].id;
      saveSessions();
    }
  } catch (_) {}
}

// Migrate legacy flat chat array into a session object if present
function loadSessions() {
  const saved = JSON.parse(localStorage.getItem(userKey("sessions")) || "null");
  if (Array.isArray(saved) && saved.length) {
    sessions = saved;
  } else {
    const legacy = JSON.parse(localStorage.getItem(userKey("chat")) || "[]");
    if (legacy.length) {
      const firstUser = legacy.find((m) => m.role === "user");
      sessions = [{
        id: "sess_" + Date.now(),
        title: (firstUser?.text || "Previous Chat").slice(0, 42),
        categoryId: currentCat.id,
        updatedAt: Date.now(),
        messages: legacy
      }];
      saveSessions();
    } else {
      sessions = [{
        id: "sess_" + Date.now(),
        title: "New Conversation",
        categoryId: currentCat.id,
        updatedAt: Date.now(),
        messages: []
      }];
    }
  }
  activeSessionId = sessions[0].id;
}

function saveSessions() {
  localStorage.setItem(userKey("sessions"), JSON.stringify(sessions));
}

function getActiveSession() {
  return sessions.find((s) => s.id === activeSessionId) || sessions[0];
}

function createNewSession() {
  // Reuse current session if it is already empty
  const current = getActiveSession();
  if (current && current.messages.length === 0) {
    renderSessions();
    renderChat();
    return;
  }
  const s = {
    id: "sess_" + Date.now(),
    title: "New Conversation",
    categoryId: currentCat.id,
    updatedAt: Date.now(),
    messages: []
  };
  sessions.unshift(s);
  activeSessionId = s.id;
  pendingAttachments = [];
  saveSessions();
  renderAttachments();
  renderSessions();
  renderChat();
}

function renderSessions() {
  const box = document.getElementById("sessionList");
  box.innerHTML = sessions
    .map(
      (s) => `
      <div class="session-item ${s.id === activeSessionId ? "active" : ""}" data-id="${s.id}">
        <span class="session-title">${escapeHtml(s.title)}</span>
        <button type="button" class="session-del" data-del="${s.id}" title="Delete chat">✕</button>
      </div>`
    )
    .join("");
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatInline(str) {
  return escapeHtml(str)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="mentor-link">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

// Full Markdown renderer supporting clean HTML tables, headings, lists, and paragraphs
function formatMarkdown(text) {
  const lines = String(text).replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    // Detect Markdown table (header row with | followed by separator row with |---)
    if (line.includes("|") && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())) {
      const parseRow = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseRow(lines[i].trim()));
        i++;
      }
      html += `<div class="table-wrap"><table class="md-table"><thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      continue;
    }

    // Headings
    if (/^#{1,3}\s+/.test(line)) {
      html += `<strong class="msg-heading">${formatInline(line.replace(/^#{1,3}\s+/, ""))}</strong>`;
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInline(lines[i].trim().replace(/^[-*•]\s+/, ""))}</li>`);
        i++;
      }
      html += `<ul>${items.join("")}</ul>`;
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${formatInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      html += `<ol>${items.join("")}</ol>`;
      continue;
    }

    if (line === "---") {
      html += `<hr class="msg-divider" />`;
      i++;
      continue;
    }

    if (/^>\s+/.test(line)) {
      const quotes = [];
      while (i < lines.length && /^>\s+/.test(lines[i].trim())) {
        quotes.push(formatInline(lines[i].trim().replace(/^>\s+/, "")));
        i++;
      }
      html += `<blockquote>${quotes.join("<br/>")}</blockquote>`;
      continue;
    }

    if (!line) {
      i++;
      continue;
    }

    html += `<p>${formatInline(line)}</p>`;
    i++;
  }
  return html;
}

function updateTriesPill(serverQuota = null) {
  const pill = document.getElementById("triesPill");
  if (!pill) return;
  if (serverQuota?.plan === "pro") {
    pill.classList.add("hidden");
    return;
  }
  if (currentUser) {
    if (serverQuota) {
      const left = Math.max(0, serverQuota.limit - serverQuota.used);
      pill.textContent = `${left} FREE QUERIES LEFT`;
      pill.classList.remove("hidden");
    } else {
      pill.classList.add("hidden");
    }
  } else {
    const used = serverQuota ? serverQuota.used : Number(localStorage.getItem("d2c_guest_tries") || "0");
    const limit = serverQuota ? serverQuota.limit : 5;
    pill.textContent = `${Math.max(0, limit - used)} FREE TRIES LEFT`;
    pill.classList.remove("hidden");
  }
}

const CATEGORY_CHIPS = {
  beauty_skincare: [
    { label: "Skincare GTM on ₹3L", prompt: "Build a 0-to-1 GTM plan for a skincare brand with ₹3L budget without burning money on Meta ads." },
    { label: "Unit economics & RTO math", prompt: "Break down the unit economics for a ₹499 face wash with ₹95 COGS and 15% RTO." },
    { label: "Pricing & bundle strategy", prompt: "How should I price single skincare SKUs vs a 3-step routine bundle to maximize AOV?" },
    { label: "D2C vs Nykaa/Amazon mix", prompt: "What should my Day 1 channel mix be between my own Shopify store, Amazon, and Nykaa?" }
  ],
  food_beverage: [
    { label: "Food brand GTM & sampling", prompt: "How do I launch a packaged snack/beverage brand from 0 to 500 orders using local sampling?" },
    { label: "Shelf-life & margin math", prompt: "What gross margin and COGS % do I need in packaged food to survive shipping and distributor margins?" },
    { label: "Quick-commerce vs D2C", prompt: "Should I launch on Blinkit/Zepto from Month 1 or build direct D2C repeat orders first?" },
    { label: "Cut FSSAI & packaging traps", prompt: "What are the biggest compliance and packaging mistakes first-time food founders make?" }
  ],
  restaurants_qsr: [
    { label: "QSR site & footfall GTM", prompt: "How do I validate location, footfall, and daily covers before signing a QSR lease?" },
    { label: "Food cost & payback math", prompt: "Break down QSR unit economics: target food cost %, rent-to-revenue ratio, and payback period." },
    { label: "Menu pricing & combos", prompt: "How do I use decoy pricing and combo meals to increase average ticket size in my restaurant?" },
    { label: "Dine-in vs Swiggy/Zomato", prompt: "How do I balance dine-in margins against 25-30% Swiggy/Zomato aggregator commissions?" }
  ],
  manufacturing_b2b: [
    { label: "First 10 B2B anchor clients", prompt: "How do I land my first 10 B2B buyers for a new manufacturing unit without a big sales team?" },
    { label: "Working capital & credit", prompt: "How do I manage 45-60 day buyer credit terms without running out of working capital?" },
    { label: "B2B pricing & volume tiers", prompt: "How should I structure MOQ-based quantity pricing for distributors vs direct bulk buyers?" },
    { label: "Direct vs distributor mix", prompt: "Should I sell direct to institutional buyers or build a regional super-stockist network?" }
  ],
  apparel_fashion: [
    { label: "Apparel GTM without dead stock", prompt: "How do I launch an apparel brand with 3-5 hero SKUs without locking cash in unsold sizes?" },
    { label: "Fix 25% RTO & returns", prompt: "My apparel brand has 25% RTO and size returns. How do I fix unit economics and COD losses?" },
    { label: "Pricing & perceived value", prompt: "How do I position and price everyday fashion above fast-fashion clones without discounting?" },
    { label: "Own store vs Myntra/Ajio", prompt: "What channel mix works best for a bootstrapped fashion brand: Shopify, Instagram, or Myntra?" }
  ],
  offline_retail: [
    { label: "Hyperlocal store GTM", prompt: "How do I drive daily footfall to a new neighborhood boutique without spending on digital ads?" },
    { label: "Rent-to-revenue math", prompt: "What should my rent, staff cost, and inventory turn be for a profitable offline retail store?" },
    { label: "In-store bundling & anchor", prompt: "How do I use anchor products and planogramming to increase basket size in my store?" },
    { label: "Offline + WhatsApp omnichannel", prompt: "How do I turn walk-in store buyers into repeat WhatsApp/online customers?" }
  ],
  home_lifestyle: [
    { label: "Lifestyle GTM via UGC", prompt: "How do I use aesthetic unboxing and micro-creators to get my first 200 home/lifestyle orders?" },
    { label: "Breakage & shipping math", prompt: "How do I price fragile home/kitchen products to absorb volumetric shipping and transit damage?" },
    { label: "Psychological & bundle pricing", prompt: "How do I bundle low-ticket home items to cross the free-shipping AOV threshold?" },
    { label: "D2C vs Amazon/Pepperfry", prompt: "How do I split inventory between my own website and marketplaces like Amazon?" }
  ],
  supplements_wellness: [
    { label: "Credence-good GTM plan", prompt: "Supplements require high trust. How do I build credibility and get my first 100 buyers?" },
    { label: "CAC payback & retention", prompt: "How do I structure 30/60-day replenishment so my supplement CAC pays back on order 1 or 2?" },
    { label: "Subscription & tier pricing", prompt: "Should I price with a 1-month trial pack and 3-month value pack? Show the math." },
    { label: "Avoid ASCI/FSSAI claim bans", prompt: "What marketing claims and compliance rules get wellness brands penalized in India?" }
  ],
  pet_care: [
    { label: "Pet community GTM", prompt: "How do I tap into pet-parent communities and vets for zero-budget customer acquisition?" },
    { label: "Repeat purchase unit math", prompt: "Break down the unit economics and 90-day LTV for a consumable pet care brand." },
    { label: "Starter kit & refill pricing", prompt: "How do I use two-part pricing or starter kits to lock in repeat pet treat/supply orders?" },
    { label: "D2C vs vet/pet-shop mix", prompt: "Should I focus on online D2C or partner with local pet clinics and grooming parlors?" }
  ],
  gadgets_electronics: [
    { label: "Gadget launch & demo GTM", prompt: "How do I launch a consumer gadget using YouTube Shorts and problem-solving demos?" },
    { label: "Warranty & return buffer", prompt: "How much margin buffer do I need for 10-18% returns, warranty replacements, and BIS/CE?" },
    { label: "Skimming vs penetration price", prompt: "Should I launch my new gadget with price skimming or penetration pricing?" },
    { label: "Amazon vs D2C channel mix", prompt: "For consumer electronics, how do I prevent price wars between Amazon and my own site?" }
  ],
  services_agencies: [
    { label: "Service GTM & first 10 clients", prompt: "How do I land my first 10 paying service/agency clients without paid ads?" },
    { label: "Control delivery variability", prompt: "How do I build SOPs so my service quality stays consistent as I hire junior staff?" },
    { label: "Retainer vs value pricing", prompt: "How do I move from hourly/cost-plus billing to value-based retainers?" },
    { label: "Inbound vs outbound mix", prompt: "What is the highest-ROI channel mix for a lean B2B/local service business?" }
  ],
  saas_digital: [
    { label: "SaaS 0-to-10 paying pilots", prompt: "How do I validate and close my first 10 paying SaaS customers before writing heavy code?" },
    { label: "CAC payback & churn math", prompt: "What churn rate and CAC payback period do I need for a bootstrapped SaaS to stay healthy?" },
    { label: "3-tier & decoy pricing", prompt: "How do I design a 3-tier SaaS pricing page using decoy pricing to push the middle plan?" },
    { label: "PLG vs founder outbound", prompt: "Should I focus on product-led self-serve signups or direct founder-led outbound?" }
  ]
};

const MODE_PLACEHOLDERS = {
  chat: "Ask anything about your startup, pricing, GTM, or attach a file...",
  audit_pricing: "Share your MRP, COGS, shipping, RTO %, or click Ask to audit your Toolkit numbers...",
  roast_deck: "Attach your pitch deck PDF or paste your pitch/landing page copy for a 100-point VC roast...",
  write_asset: "What should I write? (e.g., low-MOQ supplier email, influencer DM, WhatsApp COD bot)..."
};

const MODE_QUICK_PROMPTS = {
  audit_pricing: "Audit my current unit economics, pricing, and RTO risk using my Business Profile and Toolkit numbers.",
  roast_deck: "Roast my pitch deck/attached file against VC criteria and score it out of 100.",
  write_asset: "Write a ready-to-send supplier low-MOQ negotiation email and a nano-influencer seeding DM for my brand."
};

function setActionMode(mode) {
  currentMode = mode;
  document.querySelectorAll(".mode-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });
  const input = document.getElementById("chatInput");
  if (input) input.placeholder = MODE_PLACEHOLDERS[mode] || MODE_PLACEHOLDERS.chat;
}

function renderStarterChips() {
  const box = document.getElementById("starterChips");
  if (!box) return;
  const chips = CATEGORY_CHIPS[currentCat.id] || CATEGORY_CHIPS.beauty_skincare;
  box.innerHTML = chips
    .map((c) => `<button type="button" class="chip" data-prompt="${escapeHtml(c.prompt)}">${escapeHtml(c.label)}</button>`)
    .join("");
}

function setCategory(catId, updateActiveSession = true) {
  const found = CATEGORIES.find((c) => c.id === catId);
  if (!found) return;
  currentCat = found;
  const selects = [document.getElementById("categorySelect"), document.getElementById("drawerCategorySelect")].filter(Boolean);
  selects.forEach((s) => { s.value = currentCat.id; });
  if (updateActiveSession && sessions.length) {
    const sess = getActiveSession();
    if (sess) {
      sess.categoryId = currentCat.id;
      saveSessions();
    }
  }
  renderCategory();
  renderStarterChips();
  calcEcon();
}

function initCategorySelect() {
  const selects = [document.getElementById("categorySelect"), document.getElementById("drawerCategorySelect")].filter(Boolean);
  selects.forEach((sel) => {
    sel.innerHTML = "";
    CATEGORIES.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
    sel.value = currentCat.id;
    sel.onchange = (e) => setCategory(e.target.value, true);
  });
  renderCategory();
}

function renderCategory() {
  document.getElementById("catTitle").textContent = currentCat.name;
  document.getElementById("catMoq").textContent = currentCat.moq;
  document.getElementById("catMargin").textContent = `${currentCat.margin[0]}% to ${currentCat.margin[1]}%`;
  document.getElementById("catRto").textContent = `${currentCat.rto[0]}% to ${currentCat.rto[1]}%`;
  document.getElementById("catChannel").textContent = currentCat.channel;
  document.getElementById("catCompliance").innerHTML = currentCat.compliance.map((i) => `<li>${i}</li>`).join("");
}

function renderStage() {
  const list = document.getElementById("stageContent");
  const tasks = STAGES[currentStage];
  list.innerHTML = "";
  tasks.forEach((text, idx) => {
    const key = `${currentStage}_${idx}`;
    const isDone = !!completed[key];
    const div = document.createElement("label");
    div.className = `task-item ${isDone ? "done" : ""}`;
    div.innerHTML = `<input type="checkbox" ${isDone ? "checked" : ""} /> <span>${text}</span>`;
    div.querySelector("input").addEventListener("change", (e) => {
      completed[key] = e.target.checked;
      localStorage.setItem(userKey("completed"), JSON.stringify(completed));
      pushSyncState({ profile: { completed_stages: completed } });
      renderStage();
    });
    list.appendChild(div);
  });
  const total = Object.values(STAGES).reduce((acc, arr) => acc + arr.length, 0);
  const doneCount = Object.values(completed).filter(Boolean).length;
  document.getElementById("progressText").textContent = `${Math.round((doneCount / total) * 100)}% Done`;
}

function calcEcon() {
  const price = Number(document.getElementById("price").value) || 0;
  const cogs = Number(document.getElementById("cogs").value) || 0;
  const shipping = Number(document.getElementById("shipping").value) || 0;
  const rtoPct = (Number(document.getElementById("rto").value) || 0) / 100;
  const gwPct = (Number(document.getElementById("gateway").value) || 0) / 100;
  const cpp = Number(document.getElementById("cpp").value) || 0;

  const grossMargin = price > 0 ? ((price - cogs) / price) * 100 : 0;
  const gatewayFee = price * gwPct;
  const cm1 = price - cogs - shipping - gatewayFee;
  const trueCac = rtoPct < 1 ? cpp / (1 - rtoPct) : cpp;
  const netProfit = cm1 - trueCac;

  const verdict = document.getElementById("econVerdict");
  if (grossMargin >= currentCat.margin[0] && netProfit > 0) {
    verdict.textContent = "Healthy Unit Economics";
    verdict.className = "badge good";
  } else if (netProfit > 0) {
    verdict.textContent = "Thin Margin, Watch Costs";
    verdict.className = "badge warn";
  } else {
    verdict.textContent = "Losing Money Per Order";
    verdict.className = "badge bad";
  }

  document.getElementById("econResults").innerHTML = `
    <div><span>Gross Margin</span><strong>${grossMargin.toFixed(1)}%</strong> (Target: ${currentCat.margin[0]}%+)</div>
    <div><span>CM1 (Before Ads)</span><strong>${cm1.toFixed(0)}</strong></div>
    <div><span>True CAC (After RTO)</span><strong>${trueCac.toFixed(0)}</strong></div>
    <div><span>Net Profit / Order</span><strong>${netProfit.toFixed(0)}</strong></div>
  `;
}

function renderAuth() {
  document.getElementById("authBtn").textContent = currentUser ? `${currentUser.brand || currentUser.email}` : "SIGN IN";
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.classList.toggle("hidden", !currentUser);
  updateTriesPill();
}

function renderChat() {
  const box = document.getElementById("chatMessages");
  const session = getActiveSession();
  const messages = session?.messages || [];

  if (!messages.length) {
    const name = currentUser?.brand || "Founder";
    box.innerHTML = `
      <div class="welcome-hero">
        <h2>Hey ${escapeHtml(name)}, what are we building?</h2>
        <p>Tell me your business idea, budget, or problem in plain words. No corporate jargon from me, just straight math, real customer strategy, and your cleanest path from 0 to 1.</p>
      </div>`;
    return;
  }

  box.innerHTML = messages
    .map((m) => {
      if (m.role === "user") {
        return `<div class="msg-row user"><div class="msg-bubble-user">${escapeHtml(m.text).replace(/\n/g, "<br/>")}</div></div>`;
      }
      const body = (m.isHtml ? m.text : formatMarkdown(m.text)) + (m.extraHtml || "");
      return `<div class="msg-row mentor"><div class="avatar mentor">✦</div><div class="msg-prose">${body}</div></div>`;
    })
    .join("");
  box.scrollTop = box.scrollHeight;
}

window.switchCategoryFromChat = (catId) => {
  const found = CATEGORIES.find((c) => c.id === catId);
  if (!found) return;
  setCategory(catId, true);
  pushSyncState({ profile: { category_id: catId } });
  const session = getActiveSession();
  session.messages.push({
    role: "mentor",
    isHtml: true,
    text: `<p>Switched to <strong>${escapeHtml(found.name)}</strong> (target margin ${found.margin[0]}% to ${found.margin[1]}%). Future replies and Toolkit benchmarks will use this category.</p>`
  });
  saveSessions();
  pushSyncState({ session });
  renderChat();
};

const CATEGORY_KEYWORDS = {
  beauty_skincare: ["serum", "cream", "skincare", "face wash", "shampoo", "soap", "cosmetic", "sunscreen", "moisturizer"],
  food_beverage: ["packaged snack", "coffee", "tea", "chocolate", "beverage", "sauce", "cookie", "protein bar", "fssai"],
  restaurants_qsr: ["restaurant", "cafe", "qsr", "cloud kitchen", "dine in", "dosa", "biryani", "covers", "kitchen display", "kot"],
  manufacturing_b2b: ["factory", "manufacturing", "plant", "machinery", "b2b supplier", "wholesale unit", "contract manufacturer"],
  apparel_fashion: ["t-shirt", "hoodie", "jeans", "dress", "apparel", "clothing", "fashion", "boutique", "footwear", "sneaker"],
  offline_retail: ["offline store", "kirana", "showroom", "retail shop", "mall store"],
  home_lifestyle: ["kitchenware", "candle", "cookware", "mug", "decor", "furniture", "organizer"],
  pet_care: ["dog", "cat", "puppy", "kitten", "pet food", "pet treat", "kibble", "pet grooming", "pet supplies"],
  supplements_wellness: ["protein", "superyou", "supplement", "whey", "vitamin", "gummy", "creatine", "collagen", "probiotic"],
  gadgets_electronics: ["charger", "earbud", "smartwatch", "gadget", "electronic", "speaker"],
  services_agencies: ["agency", "salon", "clinic", "consulting", "coaching"],
  saas_digital: ["saas", "software", "pos", "operating system", "platform", "billing software", "mobile app", "web app", "subscription tool", "dashboard", "erp", "crm", "ai layer", "cloud management"]
};

function matchesWholePhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function detectCategoryMismatch(query, selectedCatId) {
  const q = (query || "").trim();
  if (!q) return null;

  const scores = {};
  for (const [catId, words] of Object.entries(CATEGORY_KEYWORDS)) {
    scores[catId] = words.reduce((acc, w) => acc + (matchesWholePhrase(q, w) ? 1 : 0), 0);
  }

  // Building software/POS/platform for a vertical (e.g., Restaurant POS SaaS) is B2B SaaS, not operating the end-customer outlet
  if (/\b(build|create|software|saas|pos|operating system|platform|app)\b/i.test(q) && scores.saas_digital >= 2) {
    scores.saas_digital += 3;
  }

  const selectedScore = scores[selectedCatId] || 0;
  let bestCatId = selectedCatId;
  let bestScore = selectedScore;

  for (const [catId, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCatId = catId;
    }
  }

  if (bestCatId === selectedCatId || bestScore === 0) return null;

  const wordCount = q.split(/\s+/).length;
  const strongOverride = bestScore >= 2 && bestScore > selectedScore;
  const shortQueryClearMismatch = wordCount <= 25 && selectedScore === 0 && bestScore >= 1;

  if (!strongOverride && !shortQueryClearMismatch) return null;
  return CATEGORIES.find((c) => c.id === bestCatId) || null;
}

function renderAttachments() {
  const box = document.getElementById("attachmentPreview");
  if (!pendingAttachments.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  box.classList.remove("hidden");
  box.innerHTML = pendingAttachments
    .map((a, i) => `<span class="att-chip">📄 ${escapeHtml(a.name)} <button type="button" onclick="removeAttachment(${i})">✕</button></span>`)
    .join("");
}

window.removeAttachment = (idx) => {
  pendingAttachments.splice(idx, 1);
  renderAttachments();
};

async function sendQuestion(q) {
  if (!currentUser) {
    const guestTries = Number(localStorage.getItem("d2c_guest_tries") || "0");
    if (guestTries >= 5) {
      document.getElementById("authModal").classList.remove("hidden");
      return;
    }
  }

  const session = getActiveSession();
  const attachedNow = [...pendingAttachments];
  pendingAttachments = [];
  renderAttachments();

  const displayMsg = attachedNow.length ? `${q}\n📎 ${attachedNow.map((a) => a.name).join(", ")}` : q;
  if (session.messages.length === 0) {
    session.title = q.slice(0, 42) + (q.length > 42 ? "..." : "");
  }
  session.messages.push({ role: "user", text: displayMsg });
  session.updatedAt = Date.now();
  saveSessions();
  renderSessions();
  renderChat();

  const localMismatch = detectCategoryMismatch(q, currentCat.id);

  const sendBtn = document.getElementById("sendBtn");
  sendBtn.disabled = true;
  sendBtn.innerHTML = "<span>Thinking...</span>";

  let reply = "";
  let apiErrorDetail = "";
  let extraHtml = "";
  let succeeded = false;

  try {
    const headers = { "Content-Type": "application/json" };
    if (sbSession?.access_token) headers.Authorization = `Bearer ${sbSession.access_token}`;
    const res = await fetch("/api/mentor", {
      method: "POST",
      headers,
      body: JSON.stringify({
        question: q,
        categoryName: currentCat.name,
        categoryId: currentCat.id,
        sessionId: session.id,
        brandName: currentUser?.brand || "Founder",
        businessContext: getBizProfile(),
        actionMode: currentMode,
        econPreset: getEconValues(),
        weeklyMetrics: weeklyMetrics.slice(-4),
        history: session.messages.slice(-7, -1),
        attachments: attachedNow
      })
    });
    const data = await res.json();
    if (res.status === 402) {
      if (data.quota) updateTriesPill(data.quota);
      if (data.code === "GUEST_QUOTA_EXCEEDED") {
        document.getElementById("authModal").classList.remove("hidden");
      }
      reply = data.error || "Free tier limit reached. Sign in or upgrade to continue.";
    } else if (res.ok && data.answer) {
      reply = data.answer;
      succeeded = true;
      if (data.quota) updateTriesPill(data.quota);

      // Auto-sync financial numbers & business context extracted from chat into Toolkit & Profile
      const syncBadges = [];
      const econMatch = reply.match(/\[SYNC_ECON:\s*(\{[\s\S]*?\})\]/);
      if (econMatch) {
        reply = reply.replace(econMatch[0], "").trim();
        try {
          const parsedEcon = JSON.parse(econMatch[1]);
          const mergedEcon = { ...getEconValues(), ...parsedEcon };
          applyEconValues(mergedEcon);
          localStorage.setItem(userKey("econ"), JSON.stringify(mergedEcon));
          pushSyncState({ profile: { econ_preset: mergedEcon } });
          if (parsedEcon.price) syncBadges.push(`SP ${parsedEcon.price}`);
          if (parsedEcon.cogs) syncBadges.push(`COGS ${parsedEcon.cogs}`);
        } catch (_) {}
      }

      const bizMatch = reply.match(/\[SYNC_BIZ:\s*(\{[\s\S]*?\})\]/);
      if (bizMatch) {
        reply = reply.replace(bizMatch[0], "").trim();
        try {
          const parsedBiz = JSON.parse(bizMatch[1]);
          const mergedBiz = { ...getBizProfile(), ...parsedBiz };
          applyBizProfile(mergedBiz);
          localStorage.setItem(userKey("biz"), JSON.stringify(mergedBiz));
          pushSyncState({ profile: { business_context: mergedBiz } });
          if (parsedBiz.budget && !syncBadges.length) syncBadges.push(`Budget ${parsedBiz.budget}`);
        } catch (_) {}
      }

      let aiSuggestedCat = null;
      const catTagMatch = reply.match(/\[SUGGEST_CATEGORY:\s*([a-z0-9_]+)\s*\]/i);
      if (catTagMatch) {
        reply = reply.replace(catTagMatch[0], "").trim();
        const foundCat = CATEGORIES.find((c) => c.id === catTagMatch[1].toLowerCase());
        if (foundCat && foundCat.id !== currentCat.id) aiSuggestedCat = foundCat;
      }

      const suggestedCat = aiSuggestedCat || localMismatch;
      if (syncBadges.length) {
        extraHtml += `<div class="sync-pill">✓ Auto-synced to Toolkit (${escapeHtml(syncBadges.join(" · "))})</div>`;
      }
      if (suggestedCat) {
        extraHtml += `<div class="cat-suggest-row"><button class="switch-cat-btn" onclick="switchCategoryFromChat('${suggestedCat.id}')">Switch category to ${escapeHtml(suggestedCat.name)} →</button></div>`;
      }
    } else if (data?.error) {
      apiErrorDetail = data.error;
    }
  } catch (err) {
    apiErrorDetail = err.message;
  }

  sendBtn.disabled = false;
  sendBtn.innerHTML = "<span>Ask ✦</span>";

  if (succeeded && !currentUser) {
    const guestTries = Number(localStorage.getItem("d2c_guest_tries") || "0");
    localStorage.setItem("d2c_guest_tries", String(guestTries + 1));
    updateTriesPill();
  }

  if (!reply) {
    const diag = apiErrorDetail ? `\n\n*(API Status: ${apiErrorDetail})*` : "";
    reply = `Could not reach the live AI right now. **This attempt was not counted against your free tries.**${diag}\n\nWait a few seconds and hit **Ask ✦** again.`;
  }

  session.messages.push({ role: "mentor", text: reply, extraHtml });
  session.updatedAt = Date.now();
  saveSessions();
  pushSyncState({ session });
  renderChat();
}

// Event Wiring
document.getElementById("openSidebarBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("collapsed");
});
document.getElementById("closeSidebarBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("collapsed");
});

document.getElementById("newChatBtn").addEventListener("click", createNewSession);

document.getElementById("sessionList").addEventListener("click", (e) => {
  const delId = e.target.dataset.del;
  if (delId) {
    e.stopPropagation();
    sessions = sessions.filter((s) => s.id !== delId);
    if (!sessions.length) {
      sessions = [{ id: "sess_" + Date.now(), title: "New Conversation", categoryId: currentCat.id, updatedAt: Date.now(), messages: [] }];
    }
    if (activeSessionId === delId) activeSessionId = sessions[0].id;
    saveSessions();
    pushSyncState({ deleteSessionId: delId });
    renderSessions();
    renderChat();
    return;
  }
  const item = e.target.closest(".session-item");
  if (!item) return;
  activeSessionId = item.dataset.id;
  const active = getActiveSession();
  if (active?.categoryId) setCategory(active.categoryId, false);
  if (window.innerWidth <= 768) document.getElementById("sidebar").classList.add("collapsed");
  renderSessions();
  renderChat();
});

function htmlMessageToText(html) {
  const div = document.createElement("div");
  div.innerHTML = html.replace(/<div class="sync-pill">[\s\S]*?<\/div>/g, "");
  div.querySelectorAll("tr").forEach((tr) => {
    const cells = [...tr.querySelectorAll("th,td")].map((c) => c.textContent.trim());
    tr.replaceWith(document.createTextNode("| " + cells.join(" | ") + " |\n"));
  });
  div.querySelectorAll("p,li,strong.msg-heading,blockquote").forEach((el) => {
    el.appendChild(document.createTextNode("\n"));
  });
  return div.textContent.replace(/\n{3,}/g, "\n\n").trim();
}

document.getElementById("downloadChatBtn").addEventListener("click", () => {
  const session = getActiveSession();
  if (!session?.messages?.length) return;
  const md = session.messages
    .map((m) => {
      const content = m.isHtml ? htmlMessageToText(m.text) : m.text;
      return `### ${m.role === "user" ? (currentUser?.brand || "Founder") : "Pocket Mentor"}\n${content}\n`;
    })
    .join("\n---\n\n");
  const blob = new Blob([md], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pocket-mentor-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
});

document.getElementById("attachBtn").addEventListener("click", () => document.getElementById("fileInput").click());
async function extractPdfText(file) {
  if (!window.pdfjsLib) return "";
  try {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    const maxPages = Math.min(pdf.numPages, 25);
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      const text = tc.items.map((it) => it.str).join(" ").replace(/\s+/g, " ").trim();
      if (text) pages.push(`[Slide/Page ${i}] ${text}`);
    }
    return pages.join("\n");
  } catch (_) {
    return "";
  }
}

document.getElementById("fileInput").addEventListener("change", async (e) => {
  const maxBinaryBytes = 2.5 * 1024 * 1024;
  for (const file of e.target.files) {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (isPdf) {
      const extracted = await extractPdfText(file);
      if (extracted.length > 40) {
        pendingAttachments.push({ name: file.name, type: "text/plain", text: extracted });
        continue;
      }
      if (file.size <= maxBinaryBytes) {
        const base64 = await new Promise((res) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result.split(",")[1]);
          reader.readAsDataURL(file);
        });
        pendingAttachments.push({ name: file.name, type: "application/pdf", base64 });
      } else {
        const box = document.getElementById("attachmentPreview");
        box.classList.remove("hidden");
        box.innerHTML = `<span class="att-chip" style="border-color:var(--accent-red);color:var(--accent-red);">⚠ ${escapeHtml(file.name)} is a scanned PDF over 2.5 MB. Export with selectable text or attach slide screenshots.</span>`;
      }
      continue;
    }

    if (file.size > maxBinaryBytes) {
      const box = document.getElementById("attachmentPreview");
      box.classList.remove("hidden");
      box.innerHTML = `<span class="att-chip" style="border-color:var(--accent-red);color:var(--accent-red);">⚠ ${escapeHtml(file.name)} is ${(file.size / 1048576).toFixed(1)} MB (max 2.5 MB).</span>`;
      continue;
    }

    if (file.type.startsWith("image/")) {
      const base64 = await new Promise((res) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result.split(",")[1]);
        reader.readAsDataURL(file);
      });
      pendingAttachments.push({ name: file.name, type: file.type, base64 });
    } else {
      const text = await file.text();
      pendingAttachments.push({ name: file.name, type: file.type || "text/plain", text });
    }
  }
  e.target.value = "";
  if (pendingAttachments.length) renderAttachments();
});

document.getElementById("stageTabs").addEventListener("click", (e) => {
  if (!e.target.classList.contains("tab")) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  e.target.classList.add("active");
  currentStage = Number(e.target.dataset.stage);
  renderStage();
});

document.getElementById("weeklyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const orders = Number(document.getElementById("wkOrders").value || 0);
  const cashSpent = Number(document.getElementById("wkSpend").value || 0);
  const rto = Number(document.getElementById("wkRto").value || 0);
  const date = new Date().toISOString().slice(0, 10);
  weeklyMetrics.push({ date, orders, cashSpent, rto });
  localStorage.setItem(userKey("weekly"), JSON.stringify(weeklyMetrics));
  pushSyncState({ profile: { weekly_metrics: weeklyMetrics } });
  e.target.reset();
  renderWeeklyMetrics();
});

function getComputedEcon() {
  const ec = getEconValues();
  const price = Number(ec.price) || 0;
  const cogs = Number(ec.cogs) || 0;
  const shipping = Number(ec.shipping) || 0;
  const rtoPct = (Number(ec.rto) || 0) / 100;
  const gwPct = (Number(ec.gateway) || 0) / 100;
  const cpp = Number(ec.cpp) || 0;
  const grossMargin = price > 0 ? ((price - cogs) / price) * 100 : 0;
  const cm1 = price - cogs - shipping - price * gwPct;
  const trueCac = rtoPct < 1 ? cpp / (1 - rtoPct) : cpp;
  const netProfit = cm1 - trueCac;
  const breakEvenRoas = cm1 > 0 ? price / cm1 : 0;
  return { price, cogs, shipping, rto: Number(ec.rto) || 0, gateway: Number(ec.gateway) || 0, cpp, grossMargin, cm1, trueCac, netProfit, breakEvenRoas };
}

document.getElementById("exportEconCsvBtn").addEventListener("click", () => {
  const e = getComputedEcon();
  const biz = getBizProfile();
  const rows = [
    ["Pocket Mentor - Unit Economics & Runway Sheet", ""],
    ["Brand", currentUser?.brand || "Founder"],
    ["Category", currentCat.name],
    ["Stage", biz.stage || "Not set"],
    ["Budget / Runway", biz.budget || "Not set"],
    ["", ""],
    ["Metric", "Value"],
    ["Selling Price (Excl. Tax)", e.price],
    ["Landed COGS", e.cogs],
    ["Shipping / Ops Cost", e.shipping],
    ["RTO / Wastage (%)", e.rto],
    ["Gateway Fee (%)", e.gateway],
    ["Gross Margin (%)", e.grossMargin.toFixed(1)],
    ["CM1 (Before Ads)", e.cm1.toFixed(2)],
    ["True CAC (After RTO)", e.trueCac.toFixed(2)],
    ["Net Profit per Order", e.netProfit.toFixed(2)],
    ["Break-Even ROAS", e.breakEvenRoas.toFixed(2) + "x"],
    ["", ""],
    ["Scale Scenario (Orders/Mo)", "Gross Revenue", "Net Profit (Post-Ads)", "Capital Locked in COGS"],
    ...[100, 300, 500, 1000].map((n) => [n, (n * e.price).toFixed(0), (n * e.netProfit).toFixed(0), (n * e.cogs).toFixed(0)])
  ];
  if (weeklyMetrics.length) {
    rows.push(["", ""], ["Weekly Date", "Orders", "Cash Spent", "RTO %"]);
    weeklyMetrics.forEach((w) => rows.push([w.date, w.orders, w.cashSpent, w.rto]));
  }
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `unit-economics-${currentCat.id}.csv`;
  a.click();
});

document.getElementById("exportLaunchPackBtn").addEventListener("click", () => {
  const biz = getBizProfile();
  const e = getComputedEcon();
  const brand = currentUser?.brand || "[Your Brand Name]";
  const md = `# ${brand} — 0-to-1 Launch Execution Pack (${currentCat.name})

## 1. Low-MOQ Supplier Negotiation Email
Subject: Pilot Production Inquiry (200-300 Units) — ${brand}

Hi [Supplier Name],
We are launching ${brand} in the ${currentCat.name} space with a lean first batch. Instead of spreading across 10 SKUs, we are focusing all volume on 1-2 hero SKUs targeting a landed COGS around ${biz.landedCogs || e.cogs}.
To make this a no-brainer for your floor:
1. We will pay 100% of raw material cost upfront, with labor settled on dispatch.
2. We want a 200-300 unit test batch first; once this sells out in 30-45 days, our reorder batch is 1,000+ units.
Please share sample lead time and pricing for 200 / 500 units.

---

## 2. WhatsApp COD Confirmation & Prepaid Nudge Script
"Hey {{Customer_Name}}! Thanks for ordering from ${brand}. Quick check before we dispatch your Cash on Delivery order (#{{Order_ID}}): Reply **1** to confirm your address, or switch to UPI right now and get instant ₹50 off via this link: [Payment_Link]. Unconfirmed COD orders are held to avoid failed deliveries."

---

## 3. 30-Day Launch Sprint
- **Week 1 (Demand & Suppliers):** Talk to 20 target buyers (never friends/family), order samples from 3 suppliers, verify Gross Margin >= ${currentCat.margin[0]}%.
- **Week 2 (Pre-Launch & Assets):** Put up a 1-page waitlist, film behind-the-scenes clips, shortlist 50 micro-creators (${currentCat.channel}).
- **Week 3 (First 50 Orders):** Ship first orders personally, capture real customer objections, automate WhatsApp COD confirmation.
- **Week 4 (Retention & Math Audit):** Track CM1 (${e.cm1.toFixed(0)}/order) and RTO (${e.rto}%). Do NOT scale paid ads until 50+ organic orders and positive CM1.
`;
  const blob = new Blob([md], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `launch-execution-pack-${currentCat.id}.md`;
  a.click();
});

function renderCleanReviewHtml(msg) {
  if (!msg) return "";
  if (msg.isHtml) {
    return msg.text
      .replace(/<div class="sync-pill">[\s\S]*?<\/div>/g, "")
      .replace(/<button class="switch-cat-btn"[\s\S]*?<\/button>/g, "");
  }
  return formatMarkdown(msg.text);
}

document.getElementById("exportTeardownPdfBtn").addEventListener("click", () => {
  const biz = getBizProfile();
  const e = getComputedEcon();
  const brand = currentUser?.brand || "Founder Venture";
  const session = getActiveSession();
  const lastMentor = [...(session?.messages || [])]
    .reverse()
    .find((m) => m.role === "mentor" && !/Could not reach the live AI|Switched to /.test(m.text));
  const totalTasks = Object.values(STAGES).reduce((acc, arr) => acc + arr.length, 0);
  const doneTasks = Object.values(completed).filter(Boolean).length;
  const pct = Math.round((doneTasks / totalTasks) * 100);

  const w = window.open("", "_blank", "width=850,height=1000");
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><title>${escapeHtml(brand)} - Investor Teardown</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=JetBrains+Mono:wght@400;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,600&display=swap" rel="stylesheet" />
  <style>
    @page { size: portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: "Newsreader", Georgia, serif; color: #1e1e20; max-width: 740px; margin: 24px auto; padding: 0 18px; line-height: 1.55; }
    h1 { font-family: "Instrument Serif", Georgia, serif; font-size: 30px; font-weight: 400; margin: 0 0 4px; }
    .meta { font-family: "JetBrains Mono", monospace; font-size: 10px; color: #666; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #c4c4be; padding-bottom: 10px; margin-bottom: 16px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .box { border: 1px solid #dcdcd8; background: #f5f5f3; padding: 10px; border-radius: 4px; }
    .box span { display: block; font-family: "JetBrains Mono", monospace; font-size: 9px; color: #76767c; text-transform: uppercase; letter-spacing: 0.05em; }
    .box strong { font-family: "JetBrains Mono", monospace; font-size: 16px; font-weight: 700; }
    h2 { font-family: "JetBrains Mono", monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; margin: 18px 0 8px; border-bottom: 1px solid #dcdcd8; padding-bottom: 4px; }
    p, li { font-size: 13px; margin: 0 0 6px; }
    ul, ol { margin: 4px 0 10px; padding-left: 18px; }
    .msg-heading { display: block; font-family: "JetBrains Mono", monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; margin: 12px 0 4px; color: #1e1e20; }
    .msg-divider { border: none; border-top: 1px solid #e2e2de; margin: 10px 0; }
    blockquote { margin: 8px 0; padding: 6px 12px; border-left: 3px solid #1e1e20; background: #f5f5f3; font-style: italic; }
    .table-wrap { margin: 10px 0; border: 1px solid #dcdcd8; border-radius: 4px; overflow: hidden; break-inside: avoid; }
    .md-table { width: 100%; border-collapse: collapse; font-family: "JetBrains Mono", monospace; font-size: 10.5px; text-align: left; }
    .md-table th { background: #f5f5f3; padding: 6px 8px; border-bottom: 1px solid #dcdcd8; text-transform: uppercase; font-size: 9.5px; }
    .md-table td { padding: 6px 8px; border-bottom: 1px solid #ececeb; vertical-align: top; }
    .md-table tr:last-child td { border-bottom: none; }
    a.mentor-link { color: #1e1e20; text-decoration: underline; }
    @media print { body { margin: 0; max-width: 100%; } }
  </style></head><body>
  <h1>${escapeHtml(brand)} — Founder &amp; Investor Teardown</h1>
  <div class="meta">${escapeHtml(currentCat.name)} · Stage: ${escapeHtml(biz.stage || "0-to-1")} · Budget: ${escapeHtml(biz.budget || "N/A")} · Checklist: ${pct}% Complete</div>
  <div class="grid">
    <div class="box"><span>Gross Margin</span><strong>${e.grossMargin.toFixed(1)}%</strong></div>
    <div class="box"><span>CM1 / Order</span><strong>${e.cm1.toFixed(0)}</strong></div>
    <div class="box"><span>True CAC (RTO)</span><strong>${e.trueCac.toFixed(0)}</strong></div>
    <div class="box"><span>Net Profit / Ord</span><strong>${e.netProfit.toFixed(0)}</strong></div>
  </div>
  <h2>Category Benchmarks &amp; Channel</h2>
  <p><strong>Target Gross Margin:</strong> ${currentCat.margin[0]}% to ${currentCat.margin[1]}% &nbsp;|&nbsp; <strong>Typical RTO:</strong> ${currentCat.rto[0]}% to ${currentCat.rto[1]}% &nbsp;|&nbsp; <strong>Scale:</strong> ${escapeHtml(currentCat.moq)}<br/><strong>Top 0-to-1 Channel:</strong> ${escapeHtml(currentCat.channel)}</p>
  <h2>Compliance Readiness</h2>
  <ul>${currentCat.compliance.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
  ${weeklyMetrics.length ? `<h2>Recent Weekly Traction</h2><p>${weeklyMetrics.slice(-3).map((m) => `${m.date}: ${m.orders} orders, ₹${m.cashSpent} spent, ${m.rto}% RTO`).join(" &nbsp;|&nbsp; ")}</p>` : ""}
  ${lastMentor ? `<h2>Latest Mentor Strategic Review</h2><div class="review-body">${renderCleanReviewHtml(lastMentor)}</div>` : ""}
  <script>window.onload = () => setTimeout(() => window.print(), 400);</script>
  </body></html>`);
  w.document.close();
});

document.getElementById("bizProfileForm").addEventListener("input", () => {
  const biz = getBizProfile();
  localStorage.setItem(userKey("biz"), JSON.stringify(biz));
  updateBizPill();
  clearTimeout(bizSyncTimer);
  bizSyncTimer = setTimeout(() => {
    pushSyncState({ profile: { business_context: biz, category_id: currentCat.id } });
  }, 600);
});
document.getElementById("bizProfileForm").addEventListener("change", () => {
  const biz = getBizProfile();
  localStorage.setItem(userKey("biz"), JSON.stringify(biz));
  updateBizPill();
  pushSyncState({ profile: { business_context: biz, category_id: currentCat.id } });
});
document.getElementById("profilePillBtn").addEventListener("click", () => {
  document.getElementById("toolkitDrawer").classList.remove("hidden");
});

document.getElementById("econForm").addEventListener("input", () => {
  calcEcon();
  const econ = getEconValues();
  localStorage.setItem(userKey("econ"), JSON.stringify(econ));
  clearTimeout(econSyncTimer);
  econSyncTimer = setTimeout(() => {
    pushSyncState({ profile: { econ_preset: econ, category_id: currentCat.id } });
  }, 600);
});
document.getElementById("toolkitBtn").addEventListener("click", () => document.getElementById("toolkitDrawer").classList.remove("hidden"));
document.getElementById("closeToolkitBtn").addEventListener("click", () => document.getElementById("toolkitDrawer").classList.add("hidden"));
document.getElementById("authBtn").addEventListener("click", () => {
  document.getElementById("authStatusMsg").classList.add("hidden");
  document.getElementById("authModal").classList.remove("hidden");
});
document.getElementById("logoutBtn").addEventListener("click", async () => {
  if (sbClient) await sbClient.auth.signOut();
  await applyAuthSession(null);
});
document.getElementById("authCancel").addEventListener("click", () => document.getElementById("authModal").classList.add("hidden"));

document.getElementById("googleAuthBtn").addEventListener("click", async () => {
  const statusEl = document.getElementById("authStatusMsg");
  statusEl.textContent = "Connecting to Google sign-in...";
  statusEl.classList.remove("hidden");
  const client = await ensureSupabaseClient();
  if (!client) {
    statusEl.textContent = sbAuthInitError || "Could not reach sign-in service. Please refresh and try again.";
    return;
  }
  const brand = document.getElementById("authBrand").value.trim();
  if (brand) localStorage.setItem("d2c_pending_brand", brand);
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin }
  });
  if (error) {
    statusEl.textContent = `Google sign-in error: ${error.message}`;
  }
});

document.getElementById("authSubmit").addEventListener("click", async () => {
  const email = document.getElementById("authEmail").value.trim();
  const brand = document.getElementById("authBrand").value.trim();
  const statusEl = document.getElementById("authStatusMsg");
  if (!email) {
    statusEl.textContent = "Please enter your email address.";
    statusEl.classList.remove("hidden");
    return;
  }
  const client = await ensureSupabaseClient();
  if (!client) {
    statusEl.textContent = sbAuthInitError || "Could not reach sign-in service. Please refresh and try again.";
    statusEl.classList.remove("hidden");
    return;
  }
  if (brand) localStorage.setItem("d2c_pending_brand", brand);

  statusEl.textContent = "Sending magic login link...";
  statusEl.classList.remove("hidden");
  const { error } = await client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: window.location.origin,
      data: brand ? { brand_name: brand } : undefined
    }
  });
  statusEl.textContent = error
    ? `Error: ${error.message}`
    : `Magic link sent to ${email}! Check your inbox and click it to sign in.`;
});

const chatInput = document.getElementById("chatInput");
chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 150) + "px";
});
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    document.getElementById("chatForm").requestSubmit();
  }
});

document.getElementById("modeTabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-tab");
  if (!btn) return;
  setActionMode(btn.dataset.mode);
});

document.getElementById("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  const fallbackPrompt = MODE_QUICK_PROMPTS[currentMode];
  if (!q && !pendingAttachments.length && !fallbackPrompt) return;
  chatInput.value = "";
  chatInput.style.height = "36px";
  sendQuestion(q || (pendingAttachments.length ? "Review my attached file(s) and give me your honest critique." : fallbackPrompt));
});

document.getElementById("starterChips").addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  sendQuestion(e.target.dataset.prompt);
});

if (window.innerWidth <= 768) {
  document.getElementById("sidebar").classList.add("collapsed");
}
loadSessions();
loadLocalBizProfile();
initCategorySelect();
renderStarterChips();
renderStage();
renderWeeklyMetrics();
calcEcon();
renderAuth();
renderSessions();
renderChat();
initSupabaseAuth();
