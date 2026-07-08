const fs = require("node:fs");
const path = require("node:path");

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function safeJson(filePath) {
  return JSON.parse(readText(filePath));
}

function flattenValue(value, prefix = "") {
  if (value == null) {
    return [];
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return [`${prefix}${String(value)}`];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flattenValue(item, `${prefix}[${index}] `));
  }

  if (typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => flattenValue(child, `${prefix}${key}: `));
  }

  return [];
}

function tokenize(text) {
  const normalized = text.toLowerCase();
  const latinTokens = normalized.match(/[a-z0-9]+/g) || [];
  const cjkTokens = normalized.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  return [...latinTokens, ...cjkTokens];
}

function scoreChunk(chunk, queryTokens) {
  const text = chunk.text.toLowerCase();
  return queryTokens.reduce((score, token) => {
    if (!text.includes(token)) {
      return score;
    }
    return score + Math.min(4, token.length);
  }, 0);
}

function chunkText(label, text, maxLength = 700) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const chunks = [];

  for (let i = 0; i < cleaned.length; i += maxLength) {
    chunks.push({
      label,
      text: cleaned.slice(i, i + maxLength),
    });
  }

  return chunks;
}

function buildLocalCorpus(rootDir) {
  const docsDir = path.join(rootDir, "docs");
  const sample = safeJson(path.join(docsDir, "nvidia-research-output-example.json"));
  const sop = readText(path.join(docsDir, "agent-research-sop.md"));
  const schema = readText(path.join(docsDir, "research-output-schema.json"));

  const sampleChunks = flattenValue(sample).map((text, index) => ({
    label: `nvidia_example_${index + 1}`,
    text,
  }));

  return [
    ...sampleChunks,
    ...chunkText("agent_sop", sop),
    ...chunkText("output_schema", schema),
  ];
}

function retrieve({ rootDir, query, limit = 8 }) {
  const tokens = tokenize(query);
  const corpus = buildLocalCorpus(rootDir);
  const scored = corpus
    .map((chunk) => ({
      ...chunk,
      score: scoreChunk(chunk, tokens),
    }))
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const selected = scored.length ? scored : corpus.slice(0, Math.min(limit, corpus.length));

  return selected.map((chunk, index) => ({
    id: `ctx_${index + 1}`,
    label: chunk.label,
    text: chunk.text,
  }));
}

function formatContext(chunks) {
  return chunks.map((chunk) => `[${chunk.id} ${chunk.label}]\n${chunk.text}`).join("\n\n");
}

module.exports = {
  retrieve,
  formatContext,
};
