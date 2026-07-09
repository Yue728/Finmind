const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_PORT = 4173;
const DEFAULT_ZHIPU_MODEL = "glm-4-flash";
const DEFAULT_PYTHON_PATH = "python3";

function parseEnvValue(value) {
  const trimmedValue = value.trim();

  if (
    (trimmedValue.startsWith('"') && trimmedValue.endsWith('"')) ||
    (trimmedValue.startsWith("'") && trimmedValue.endsWith("'"))
  ) {
    return trimmedValue.slice(1, -1);
  }

  return trimmedValue;
}

function loadDotEnv(rootDir) {
  if (process.env.FIN_MIND_SKIP_DOTENV === "1") {
    return {};
  }

  const envPath = path.join(rootDir, ".env");

  if (!fs.existsSync(envPath)) {
    return {};
  }

  const entries = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith("#")) {
      return;
    }

    const separatorIndex = trimmedLine.indexOf("=");

    if (separatorIndex === -1) {
      return;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const value = trimmedLine.slice(separatorIndex + 1);

    if (key) {
      entries[key] = parseEnvValue(value);
    }
  });

  return entries;
}

function getConfig() {
  const dotEnv = loadDotEnv(ROOT_DIR);

  return {
    rootDir: ROOT_DIR,
    port: Number(process.env.PORT || dotEnv.PORT || DEFAULT_PORT),
    zhipuApiKey: process.env.ZHIPU_API_KEY || dotEnv.ZHIPU_API_KEY || "",
    zhipuModel: process.env.ZHIPU_MODEL || dotEnv.ZHIPU_MODEL || DEFAULT_ZHIPU_MODEL,
    zhipuBaseUrl:
      process.env.ZHIPU_BASE_URL ||
      dotEnv.ZHIPU_BASE_URL ||
      "https://open.bigmodel.cn/api/paas/v4/chat/completions",
    enableCnDataSources:
      (process.env.FIN_MIND_ENABLE_CN_DATA_SOURCES || dotEnv.FIN_MIND_ENABLE_CN_DATA_SOURCES || "") === "1",
    pythonPath: process.env.FIN_MIND_PYTHON || dotEnv.FIN_MIND_PYTHON || DEFAULT_PYTHON_PATH,
  };
}

module.exports = {
  getConfig,
  loadDotEnv,
};
