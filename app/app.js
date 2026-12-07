const DEFAULT_CATEGORIES = [
  {
    id: "beauty_skincare",
    name: "Beauty, Skincare & Personal Care",
    margin: [60, 75],
    rto: [8, 15],
    moq: "200–500 units",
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
    moq: "300–500 units",
    channel: "Local pop-ups, tasting samples + WhatsApp reorder loops",
    compliance: [
      "Food safety registration (FSSAI / FDA)",
      "Nutritional facts, allergens & shelf-life testing",
      "Tamper-evident food-grade packaging"
    ]
  },
  {
    id: "apparel_fashion",
    name: "Apparel, Footwear & Fashion",
    margin: [55, 70],
    rto: [18, 28],
    moq: "50–150 units per size/color",
    channel: "Founder styling Reels/TikToks + micro-creator try-on hauls",
    compliance: [
      "Wash-care & fabric composition labels",
      "Clear size chart with model measurements"
    ]
  },
  {
    id: "home_lifestyle",
    name: "Home, Kitchen & Lifestyle",
    margin: [55, 68],
    rto: [8, 15],
    moq: "100–300 units",
    channel: "Aesthetic unboxing videos + Pinterest/Instagram Reels",
    compliance: [
      "Drop-test packaging for fragile items",
      "Material safety (BPA-free / food-safe if kitchenware)"
    ]
  },
  {
    id: "pet_care",
    name: "Pet Care & Supplies",
    margin: [55, 70],
    rto: [6, 12],
    moq: "200–400 units",
    channel: "Pet-parent communities + cute UGC challenges",
    compliance: [
      "Pet food/supplement safety & ingredient disclosure",
      "Non-toxic material certification for toys"
    ]
  },
  {
    id: "supplements_wellness",
    name: "Health, Wellness & Supplements",
    margin: [65, 80],
    rto: [8, 15],
    moq: "300–500 units",
    channel: "Educational content + 30/60-day replenishment",
    compliance: [
      "Nutraceutical / FSSAI / FDA compliance",
      "Lab-tested COA (Certificate of Analysis) per batch",
      "Avoid illegal medical/cure claims in ads"
    ]
  },
  {
    id: "gadgets_electronics",
    name: "Consumer Gadgets & Accessories",
    margin: [45, 60],
    rto: [10, 18],
    moq: "100–300 units",
    channel: "Tech/desk-setup Shorts + problem-solving demos",
    compliance: [
      "Safety certifications (BIS / CE / FCC / RoHS)",
      "Clear 6–12 month warranty & replacement policy"
    ]
  }
];

const STAGES = {
  0: [
    "Do NOT rent an office, hire an agency, or run Meta ads on Day 1.",
    "Split budget 40% Inventory / 30% Content & Store / 30% Buffer.",
    "Pick 1–3 hero SKUs only (avoid trapped cash in 10+ SKUs).",
    "If partnering with a co-founder, run a 30-day sprint + 4-yr vesting (1-yr cliff).",
    "Check trademark/domain/handle availability before printing labels."
  ],
  1: [
    "Order physical samples from at least 3 manufacturers before committing.",
    "Negotiate low MOQ (200–500 units) by paying raw materials upfront.",
    "Verify Gross Margin is 55–65%+ using the Unit Economics calculator.",
    "While waiting for stock: build a 1-page waitlist & film behind-the-scenes content.",
    "While waiting for stock: list 50 nano-influencers (1k–15k) to gift on launch."
  ],
  2: [
    "Pack & ship your first 100–300 orders from home using a shipping aggregator.",
    "Enable automated WhatsApp/SMS confirmation on COD orders to cut RTO.",
    "Seed 50 nano-influencers with free product + handwritten note (no ad spend).",
    "Set up 3 Day-1 flows: Abandoned Cart, Post-Purchase Care, Replenishment.",
    "Include a 'Tag us for 15% off' card inside every box."
  ],
  3: [
    "Only test paid ads after 50–100+ organic sales & positive CM1 (>45%).",
    "Hire part-time/freelancers first (Ops/Support & Video Editor) with paid test tasks.",
    "Move to a 3PL only when shipping 300+ orders/month consistently.",
    "Track 5 investor metrics: Revenue, CM1/CM2, True CAC, Repeat Rate, Cash Cycle.",
    "Build your 10-slide D2C Pitch Deck only when raising for inventory/proven ads."
  ]
};

const customCategories = JSON.parse(localStorage.getItem("d2c_custom_categories") || "[]");
const CATEGORIES = [...DEFAULT_CATEGORIES, ...customCategories];

let currentUser = JSON.parse(localStorage.getItem("d2c_current_user") || "null");
const userKey = (suffix) => `${currentUser ? currentUser.email : "guest"}_${suffix}`;

let currentCat = CATEGORIES[0];
let currentStage = 0;
let completed = JSON.parse(localStorage.getItem(userKey("completed")) || "{}");
let chatHistory = JSON.parse(localStorage.getItem(userKey("chat")) || "[]");
let pendingAttachments = [];

function formatMarkdown(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/^#{1,3}\s+(.+)$/gm, '<strong class="msg-heading">$1</strong>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");
}

function updateTriesPill() {
  const pill = document.getElementById("triesPill");
  if (currentUser) {
    pill.textContent = `Signed in: ${currentUser.brand || currentUser.email}`;
  } else {
    const used = Number(localStorage.getItem("d2c_guest_tries") || "0");
    pill.textContent = `${Math.max(0, 5 - used)} free tries left`;
  }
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
    sel.onchange = (e) => {
      currentCat = CATEGORIES.find((c) => c.id === e.target.value) || CATEGORIES[0];
      selects.forEach((s) => { s.value = currentCat.id; });
      renderCategory();
      calcEcon();
    };
  });
  renderCategory();
}

function renderCategory() {
  document.getElementById("catTitle").textContent = currentCat.name;
  document.getElementById("catMoq").textContent = `MOQ: ${currentCat.moq}`;
  document.getElementById("catMargin").textContent = `${currentCat.margin[0]}% – ${currentCat.margin[1]}%`;
  document.getElementById("catRto").textContent = `${currentCat.rto[0]}% – ${currentCat.rto[1]}%`;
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
    verdict.textContent = "Thin Margin — Watch Costs";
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
  document.getElementById("authBtn").textContent = currentUser ? `${currentUser.brand || currentUser.email}` : "Sign In";
  updateTriesPill();
}

function renderChat() {
  const box = document.getElementById("chatMessages");
  if (!chatHistory.length) {
    box.innerHTML = `<div class="chat-msg mentor"><small>Pocket Mentor</small>Hey ${currentUser?.brand || "Founder"} — I've built 10+ startups, read 1,000+ pitch decks, and watched plenty of good founders run out of cash over avoidable mistakes.<br/><br/>Tell me what you're building, what your budget looks like, or what's keeping you stuck today. Let's figure out your cleanest path from 0 to 1.</div>`;
    return;
  }
  box.innerHTML = chatHistory
    .map((m) => {
      const label = m.role === "user" ? (currentUser?.brand || "Founder") : "Pocket Mentor";
      const body = m.isHtml ? m.text : formatMarkdown(m.text);
      return `<div class="chat-msg ${m.role}"><small>${label}</small>${body}</div>`;
    })
    .join("");
  box.scrollTop = box.scrollHeight;
}

window.switchCategoryFromChat = (catId) => {
  const found = CATEGORIES.find((c) => c.id === catId);
  if (!found) return;
  currentCat = found;
  document.getElementById("categorySelect").value = catId;
  renderCategory();
  calcEcon();
  chatHistory.push({
    role: "mentor",
    isHtml: true,
    text: `Switched to <strong>${found.name}</strong> (target margin ${found.margin[0]}–${found.margin[1]}%, MOQ ${found.moq}). Fire away with your question!`
  });
  localStorage.setItem(userKey("chat"), JSON.stringify(chatHistory));
  renderChat();
};

const CATEGORY_KEYWORDS = {
  beauty_skincare: ["serum", "cream", "skincare", "face", "hair", "shampoo", "soap", "cosmetic", "beauty", "lip", "sunscreen"],
  food_beverage: ["snack", "coffee", "tea", "chocolate", "drink", "beverage", "sauce", "food", "cookie", "bar"],
  apparel_fashion: ["shirt", "t-shirt", "hoodie", "jeans", "dress", "apparel", "clothing", "fashion", "shoe", "sneaker"],
  home_lifestyle: ["kitchen", "candle", "pan", "mug", "decor", "home", "desk", "organizer", "bottle", "lamp"],
  pet_care: ["dog", "cat", "pet", "treat", "kibble", "leash", "collar", "grooming"],
  supplements_wellness: ["protein", "superyou", "supplement", "whey", "vitamin", "gummy", "creatine", "collagen", "nutrition", "probiotic"],
  gadgets_electronics: ["charger", "earbud", "watch", "gadget", "electronic", "cable", "speaker", "tech"]
};

function detectCategoryMismatch(query, selectedCatId) {
  const ql = query.toLowerCase();
  for (const [catId, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (catId !== selectedCatId && words.some((w) => ql.includes(w))) {
      return CATEGORIES.find((c) => c.id === catId);
    }
  }
  return null;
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
    .map((a, i) => `<span class="att-chip">📄 ${a.name} <button type="button" onclick="removeAttachment(${i})">✕</button></span>`)
    .join("");
}

window.removeAttachment = (idx) => {
  pendingAttachments.splice(idx, 1);
  renderAttachments();
};

document.getElementById("attachBtn").addEventListener("click", () => document.getElementById("fileInput").click());
document.getElementById("fileInput").addEventListener("change", async (e) => {
  for (const file of e.target.files) {
    if (file.size > 4 * 1024 * 1024) continue;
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
  renderAttachments();
});

document.getElementById("newChatBtn").addEventListener("click", () => {
  chatHistory = [];
  pendingAttachments = [];
  localStorage.setItem(userKey("chat"), "[]");
  renderAttachments();
  renderChat();
});

document.getElementById("downloadChatBtn").addEventListener("click", () => {
  if (!chatHistory.length) return;
  const md = chatHistory
    .map((m) => `### ${m.role === "user" ? (currentUser?.brand || "Founder") : "Pocket Mentor"}\n${m.text.replace(/<[^>]+>/g, "")}\n`)
    .join("\n---\n\n");
  const blob = new Blob([md], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pocket-mentor-chat-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
});

async function sendQuestion(q) {
  if (!currentUser) {
    const guestTries = Number(localStorage.getItem("d2c_guest_tries") || "0");
    if (guestTries >= 5) {
      document.getElementById("authModal").classList.remove("hidden");
      return;
    }
    localStorage.setItem("d2c_guest_tries", String(guestTries + 1));
    updateTriesPill();
  }

  const attachedNow = [...pendingAttachments];
  pendingAttachments = [];
  renderAttachments();

  const displayMsg = attachedNow.length ? `${q}\n📎 ${attachedNow.map((a) => a.name).join(", ")}` : q;
  chatHistory.push({ role: "user", text: displayMsg });
  renderChat();

  const mismatch = detectCategoryMismatch(q, currentCat.id);
  if (mismatch) {
    const msg = `Hold on — you're asking about <strong>${mismatch.name}</strong>, while <strong>${currentCat.name}</strong> is selected. Margin, MOQ, and compliance math are totally different.<br/><button class="switch-cat-btn" onclick="switchCategoryFromChat('${mismatch.id}')">Switch to ${mismatch.name}</button>`;
    chatHistory.push({ role: "mentor", isHtml: true, text: msg });
    localStorage.setItem(userKey("chat"), JSON.stringify(chatHistory));
    renderChat();
    return;
  }

  const sendBtn = document.getElementById("sendBtn");
  sendBtn.disabled = true;
  sendBtn.textContent = "Thinking...";

  let reply = "";
  let apiErrorDetail = "";
  let isHtml = false;
  try {
    const res = await fetch("/api/mentor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: q,
        categoryName: currentCat.name,
        categoryId: currentCat.id,
        userId: currentUser?.email || null,
        brandName: currentUser?.brand || "Founder",
        history: chatHistory.slice(-7, -1),
        attachments: attachedNow
      })
    });
    const data = await res.json();
    if (res.ok && data.answer) {
      reply = data.answer;
      const catMatch = reply.match(/\[NEW_CATEGORY:\s*(\{[\s\S]*?\})\]/);
      if (catMatch) {
        try {
          const newCat = JSON.parse(catMatch[1]);
          reply = reply.replace(catMatch[0], "").trim();
          if (!CATEGORIES.find((c) => c.id === newCat.id)) {
            CATEGORIES.push(newCat);
            customCategories.push(newCat);
            localStorage.setItem("d2c_custom_categories", JSON.stringify(customCategories));
            initCategorySelect();
          }
          reply = formatMarkdown(reply) + `<br/><button class="switch-cat-btn" onclick="switchCategoryFromChat('${newCat.id}')">Switch to ${newCat.name}</button>`;
          isHtml = true;
        } catch (_) {}
      }
    } else if (data?.error) {
      apiErrorDetail = data.error;
    }
  } catch (err) {
    apiErrorDetail = err.message;
  }

  sendBtn.disabled = false;
  sendBtn.textContent = "Ask ✦";

  if (!reply) {
    const priceMatch = q.match(/(?:price|selling|sp|mrp)\D*(\d{2,6})/i);
    const cogsMatch = q.match(/(?:cogs|cost|landed)\D*(\d{2,6})/i);
    const diag = apiErrorDetail ? `\n\n*(API Status: ${apiErrorDetail})*` : "";
    if (priceMatch && cogsMatch) {
      const sp = Number(priceMatch[1]);
      const cg = Number(cogsMatch[1]);
      const gm = sp > 0 ? (((sp - cg) / sp) * 100).toFixed(1) : 0;
      const cm1 = sp - cg - 65;
      reply = `Let's run the quick survival math on **SP ${sp} / COGS ${cg}** for **${currentCat.name}**:\n\n• **Gross Margin:** **${gm}%** (Target: ${currentCat.margin[0]}%+)\n• **Est. CM1 (after shipping & gateway):** **~${cm1}/unit**\n• **RTO Watch:** At ${currentCat.rto[0]}–${currentCat.rto[1]}% RTO, true CAC jumps 15–20%.${diag}`;
    } else {
      reply = `Live AI couldn't respond right now.${diag}\n\nTry hitting **Ask ✦** again, or add a free **GROQ_API_KEY** in Vercel Environment Variables so you never hit Gemini free-tier limits.`;
    }
  }

  chatHistory.push({ role: "mentor", text: reply, isHtml });
  localStorage.setItem(userKey("chat"), JSON.stringify(chatHistory));
  renderChat();
}

// Event Wiring
document.getElementById("stageTabs").addEventListener("click", (e) => {
  if (!e.target.classList.contains("tab")) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  e.target.classList.add("active");
  currentStage = Number(e.target.dataset.stage);
  renderStage();
});

document.getElementById("econForm").addEventListener("input", calcEcon);
document.getElementById("toolkitBtn").addEventListener("click", () => document.getElementById("toolkitDrawer").classList.remove("hidden"));
document.getElementById("closeToolkitBtn").addEventListener("click", () => document.getElementById("toolkitDrawer").classList.add("hidden"));
document.getElementById("authBtn").addEventListener("click", () => document.getElementById("authModal").classList.remove("hidden"));
document.getElementById("authCancel").addEventListener("click", () => document.getElementById("authModal").classList.add("hidden"));

document.getElementById("authSubmit").addEventListener("click", async () => {
  const email = document.getElementById("authEmail").value.trim();
  const brand = document.getElementById("authBrand").value.trim();
  if (!email) return;
  currentUser = { email, brand };
  localStorage.setItem("d2c_current_user", JSON.stringify(currentUser));
  chatHistory = JSON.parse(localStorage.getItem(userKey("chat")) || "[]");
  completed = JSON.parse(localStorage.getItem(userKey("completed")) || "{}");
  document.getElementById("authModal").classList.add("hidden");

  // Sync saved history from Supabase if local history is empty
  if (!chatHistory.length) {
    try {
      const r = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "load_history", userId: email })
      });
      if (r.ok) {
        const d = await r.json();
        if (Array.isArray(d.history) && d.history.length) {
          chatHistory = d.history.map((row) => ({ role: row.role, text: row.message }));
          localStorage.setItem(userKey("chat"), JSON.stringify(chatHistory));
        }
      }
    } catch (_) {}
  }

  renderAuth();
  renderStage();
  renderChat();
});

const chatInput = document.getElementById("chatInput");
chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 160) + "px";
});
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    document.getElementById("chatForm").requestSubmit();
  }
});

document.getElementById("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q && !pendingAttachments.length) return;
  chatInput.value = "";
  chatInput.style.height = "48px";
  sendQuestion(q || "Review my attached file(s) and give me your honest critique.");
});

document.getElementById("starterChips").addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  sendQuestion(e.target.dataset.prompt);
});

initCategorySelect();
renderStage();
calcEcon();
renderAuth();
renderChat();
