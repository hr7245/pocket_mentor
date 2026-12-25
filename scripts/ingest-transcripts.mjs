// Ingests cleaned marketing lecture transcripts from d:\AI_Workspace\Transcripts into Supabase knowledge_chunks
// Run with:
//   $env:SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
//   $env:SUPABASE_ANON_KEY="YOUR_PUBLISHABLE_KEY"
//   node scripts/ingest-transcripts.mjs

import fs from "fs";
import path from "path";

const TRANSCRIPT_DIR = process.env.TRANSCRIPT_DIR || "d:\\AI_Workspace\\Transcripts";
const CHUNK_SIZE = 1000;
const MAX_CHUNKS_PER_FILE = 30;

function cleanTranscript(raw) {
  return raw
    .replace(/^#.*$/gm, "")
    .replace(/\*\*Source File:\*\*.*$/gm, "")
    .replace(/-\s*\*\*\[\d{2}:\d{2}:\d{2}\]\*\*\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function chunkText(text, size = CHUNK_SIZE, maxChunks = MAX_CHUNKS_PER_FILE) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    const slice = text.slice(i, i + size).trim();
    if (slice.length > 120) chunks.push(slice);
  }
  return chunks.slice(0, maxChunks);
}

async function run() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.error("❌ Set SUPABASE_URL and SUPABASE_ANON_KEY first.");
    process.exit(1);
  }
  if (!fs.existsSync(TRANSCRIPT_DIR)) {
    console.error(`❌ Transcript directory not found: ${TRANSCRIPT_DIR}`);
    process.exit(1);
  }

  const mdFiles = fs
    .readdirSync(TRANSCRIPT_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("Zoom Meeting 2026-09-05") && !f.startsWith("Zoom Meeting 2026-09-20"));

  let totalSaved = 0;
  for (const file of mdFiles) {
    const raw = fs.readFileSync(path.join(TRANSCRIPT_DIR, file), "utf8");
    const clean = cleanTranscript(raw);
    const chunks = chunkText(clean);
    if (!chunks.length) continue;

    const title = `Marketing Lecture: ${file.replace(/\.md$/, "")}`;
    const rows = chunks.map((content) => ({
      source_title: title,
      source_url: `local://transcripts/${encodeURIComponent(file)}`,
      content
    }));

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

  console.log(`\n🎉 Done! Total transcript chunks ingested: ${totalSaved}`);
}

run();
