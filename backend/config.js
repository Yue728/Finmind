const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_PORT = 4173;
const DEFAULT_ZHIPU_MODEL = "glm-4-flash";

function getConfig() {
  return {
    rootDir: ROOT_DIR,
    port: Number(process.env.PORT || DEFAULT_PORT),
    zhipuApiKey: process.env.ZHIPU_API_KEY || "",
    zhipuModel: process.env.ZHIPU_MODEL || DEFAULT_ZHIPU_MODEL,
    zhipuBaseUrl:
      process.env.ZHIPU_BASE_URL ||
      "https://open.bigmodel.cn/api/paas/v4/chat/completions",
  };
}

module.exports = {
  getConfig,
};
