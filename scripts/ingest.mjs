// Run with:
//   $env:SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
//   $env:SUPABASE_ANON_KEY="YOUR_PUBLISHABLE_KEY"
//   node scripts/ingest.mjs

import fs from "fs";
import path from "path";

const SOURCES = [
  // Core Startup & PMF Essays
  { title: "How to Get Startup Ideas (Paul Graham)", url: "https://paulgraham.com/startupideas.html" },
  { title: "Do Things That Don't Scale (Paul Graham)", url: "https://paulgraham.com/ds.html" },
  { title: "Default Alive or Default Dead (Paul Graham)", url: "https://paulgraham.com/aord.html" },
  { title: "Ramen Profitable (Paul Graham)", url: "https://paulgraham.com/ramenprofitable.html" },
  { title: "How to Raise Money (Paul Graham)", url: "https://paulgraham.com/fr.html" },
  { title: "Maker's Schedule, Manager's Schedule (Paul Graham)", url: "https://paulgraham.com/makersschedule.html" },
  { title: "How to Hire (Sam Altman)", url: "https://blog.samaltman.com/how-to-hire" },
  { title: "The Price Is Right (Sequoia Capital)", url: "https://www.sequoiacap.com/article/pricing-your-product/" },
  { title: "Writing a Business Plan / Pitch Deck (Sequoia)", url: "https://www.sequoiacap.com/article/writing-a-business-plan/" },
  { title: "16 Startup Metrics (a16z)", url: "https://a16z.com/16-startup-metrics/" },
  { title: "Good Product Manager / Bad Product Manager (a16z)", url: "https://a16z.com/good-product-manager-bad-product-manager/" },
  { title: "Growth Loops are the New Funnels (Reforge)", url: "https://www.reforge.com/blog/growth-loops" },
  { title: "38 Reasons Why Investors Say No (NFX)", url: "https://www.nfx.com/post/38-reasons-investors-say-no" },
  { title: "Dangerous Seduction of LTV (Bill Gurley)", url: "https://abovethecrowd.com/2012/09/04/the-dangerous-seduction-of-the-lifetime-value-ltv-formula/" },
  { title: "Invest in Lines, Not Dots (Mark Suster)", url: "https://bothsidesofthetable.com/invest-in-lines-not-dots-611f36491d73" },
  { title: "How Superhuman Built a PMF Engine (First Round)", url: "https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit/" },
  { title: "Give Away Your Legos (First Round)", url: "https://review.firstround.com/give-away-your-legos-and-other-commandments-for-scaling-startups/" },
  { title: "Guide to Seed Fundraising (YC)", url: "https://www.ycombinator.com/library/4A-a-guide-to-seed-fundraising" },
  { title: "Startup Pricing 101 (YC)", url: "https://www.ycombinator.com/library/6h-startup-pricing-101" },
  { title: "Tarpit Ideas (YC)", url: "https://www.ycombinator.com/library/Ij-tarpit-ideas" },
  { title: "GoKwik Blog (RTO & India D2C)", url: "https://www.gokwik.co/blog" },
  { title: "Indus Valley Annual Report (Blume)", url: "https://blume.vc/reports/indus-valley-annual-report" },

  // Podcast RSS Feeds (Episodes & Show Notes)
  { title: "The Bootstrapped Founder RSS", url: "https://feeds.transistor.fm/the-bootstrapped-founder", isRss: true },
  { title: "Startups For the Rest of Us RSS", url: "https://feeds.feedburner.com/StartupsForTheRestOfUs", isRss: true },
  { title: "Lenny's Podcast RSS", url: "https://api.substack.com/feed/podcast/10845.rss", isRss: true },
  { title: "How I Built This RSS", url: "https://rss.art19.com/how-i-built-this", isRss: true },
  { title: "Acquired RSS", url: "https://feeds.transistor.fm/acquired", isRss: true },
  { title: "My First Million RSS", url: "https://feeds.megaphone.fm/HS2300184645", isRss: true },
  { title: "The Game - Alex Hormozi RSS", url: "https://feeds.megaphone.fm/thegame", isRss: true },
  { title: "In Depth - First Round RSS", url: "https://feeds.megaphone.fm/in-depth", isRss: true },
  { title: "Y Combinator Startup Podcast RSS", url: "https://feeds.transistor.fm/y-combinator", isRss: true },
  { title: "20VC RSS", url: "https://thetwentyminutevc.libsyn.com/rss", isRss: true },
  { title: "Building in India - Blume RSS", url: "https://feeds.transistor.fm/blume-podcast", isRss: true },

  // Economics, Startup Law & Fundraising Resources
  { title: "Beyond the Raise: VC in 2027 (StartupBOS)", url: "https://www.startupbos.org/post/beyond-the-raise-what-founders-need-to-know-about-venture-capital-in-2027" },
  { title: "India Startup Law & Policy Guidebook (Khaitan & Co)", url: "https://www.khaitanco.com/sites/default/files/2025-11/India%20Startup%20Law%20&%20Policy%20Guidebook.pdf" },
  { title: "Startup Legal Playbook v3 (iTechLaw)", url: "https://www.itechlaw.org/wp-content/uploads/2025/05/Startup-Legal-Playbook-v3.pdf" },
  { title: "McKinsey on Investing Issue 12", url: "https://www.mckinsey.com/~/media/mckinsey/industries/private%20equity%20and%20principal%20investors/our%20insights/mckinsey%20on%20investing%20issue%2012/mckinsey-on-investing-issue-12.pdf" },
  { title: "Fundraising Playbook (Saurav Nanda)", url: "https://sauravnanda.com/resources/fundraising-playbook.pdf" },
  { title: "Startup Funding Book (UCSD)", url: "https://innovation.ucsd.edu/startup/startup-toolkit/Startup-Funding-Book.pdf" },
  { title: "Macroeconomics Revision Handbook (DSE)", url: "https://divineschoolofeconomics.com/resources/macroeconomics-revision-handbook/dse-macroeconomics-revision-handbook-2027.pdf" },
  { title: "Microeconomics 7th Ed (Perloff)", url: "https://unitimesofficial.wordpress.com/wp-content/uploads/2021/03/microeconomics-seventh-edition-by-jeffrey-m.-perloff.pdf" }
];

const stripHtml = (html) =>
  html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function extractText(raw, isRss) {
  if (!isRss) return stripHtml(raw);
  const items = [...raw.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 25);
  return items
    .map((m) => {
      const title = stripHtml(m[1].match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
      const desc = stripHtml(m[1].match(/<description>([\s\S]*?)<\/description>/i)?.[1] || "");
      return `${title}: ${desc}`.slice(0, 850);
    })
    .filter(Boolean)
    .join(" || ");
}

const chunkText = (text, size = 900, maxChunks = 15) => {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size));
  return chunks.slice(0, maxChunks);
};

async function run() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.error("❌ Set SUPABASE_URL and SUPABASE_ANON_KEY first.");
    process.exit(1);
  }

  let totalSaved = 0;

  // 1. Ingest all local Knowledge Brain markdown playbooks (including 09-gtm-and-marketing-mastery.md)
  const kbDir = path.resolve("knowledge-brain");
  if (fs.existsSync(kbDir)) {
    for (const file of fs.readdirSync(kbDir).filter((f) => f.endsWith(".md"))) {
      const rawMd = fs.readFileSync(path.join(kbDir, file), "utf8");
      const chunks = chunkText(rawMd.replace(/\s+/g, " ").trim(), 900, 100);
      const rows = chunks.map((content) => ({
        source_title: `Brain Playbook: ${file}`,
        source_url: `local://knowledge-brain/${file}`,
        content
      }));
      if (rows.length) {
        // Delete previous chunks for this playbook so re-running ingest.mjs never creates duplicates
        await fetch(
          `${process.env.SUPABASE_URL}/rest/v1/knowledge_chunks?source_url=eq.${encodeURIComponent(`local://knowledge-brain/${file}`)}`,
          {
            method: "DELETE",
            headers: {
              apikey: process.env.SUPABASE_ANON_KEY,
              Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
            }
          }
        );
        const sbRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/knowledge_chunks`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
            Prefer: "return=minimal"
          },
          body: JSON.stringify(rows)
        });
        if (sbRes.ok) {
          totalSaved += rows.length;
          console.log(`✅ ${rows.length} chunks saved from ${file}`);
        } else {
          console.error(`❌ ${file}: ${await sbRes.text()}`);
        }
      }
    }
  }

  // 2. Ingest external articles & podcast RSS feeds
  for (const src of SOURCES) {
    try {
      const res = await fetch(src.url, { headers: { "User-Agent": "PocketMentorCorpusBot/1.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.text();
      const clean = extractText(raw, src.isRss);
      const chunks = chunkText(clean);

      const rows = chunks.map((content) => ({
        source_title: src.title,
        source_url: src.url,
        content
      }));

      if (!rows.length) continue;

      const sbRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/knowledge_chunks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
          Prefer: "return=minimal"
        },
        body: JSON.stringify(rows)
      });

      if (!sbRes.ok) {
        console.error(`❌ ${src.title}: ${await sbRes.text()}`);
      } else {
        totalSaved += rows.length;
        console.log(`✅ ${rows.length} chunks saved from ${src.title}`);
      }
    } catch (err) {
      console.warn(`⚠ Skipped ${src.title}: ${err.message}`);
    }
  }
  console.log(`\n🎉 Done! Total chunks ingested: ${totalSaved}`);
}

run();
