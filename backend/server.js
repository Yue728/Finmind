const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { getConfig } = require("./config");
const { answerChat, runResearch } = require("./agent");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

async function readRequestJson(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");

  if (!rawBody) {
    return {};
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    const error = new Error("invalid_json");
    error.statusCode = 400;
    throw error;
  }
}

function hasNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function serveStatic(request, response, rootDir) {
  const url = new URL(request.url, "http://127.0.0.1");
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.normalize(path.join(rootDir, requestedPath));

  if (!filePath.startsWith(rootDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  response.writeHead(200, {
    "Content-Type": MIME_TYPES[path.extname(filePath)] || "application/octet-stream",
  });
  fs.createReadStream(filePath).pipe(response);
}

function createServer() {
  const config = getConfig();

  return http.createServer(async (request, response) => {
    try {
      if (request.method === "POST" && request.url === "/api/chat") {
        const body = await readRequestJson(request);

        if (!hasNonEmptyString(body.question)) {
          sendJson(response, 400, {
            error: "missing_question",
          });
          return;
        }

        const result = await answerChat({
          question: body.question,
          currentEntity: body.currentEntity || "NVIDIA 英伟达",
        });
        sendJson(response, 200, result);
        return;
      }

      if (request.method === "POST" && request.url === "/api/research") {
        const body = await readRequestJson(request);

        if (!hasNonEmptyString(body.query)) {
          sendJson(response, 400, {
            error: "missing_query",
          });
          return;
        }

        const result = await runResearch({
          query: body.query,
        });
        sendJson(response, 200, result);
        return;
      }

      serveStatic(request, response, config.rootDir);
    } catch (error) {
      sendJson(response, error.statusCode || 500, {
        error: error.message || "internal_error",
      });
    }
  });
}

if (require.main === module) {
  const config = getConfig();
  createServer().listen(config.port, () => {
    console.log(`Fin mind server running at http://127.0.0.1:${config.port}`);
  });
}

module.exports = {
  createServer,
};
