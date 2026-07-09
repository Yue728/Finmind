async function callZhipuChat({
  apiKey,
  baseUrl,
  model,
  messages,
  temperature = 0.35,
  timeoutMs = 25000,
}) {
  if (!apiKey) {
    return {
      ok: false,
      text: "",
      error: "missing_api_key",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response;

  try {
    response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    return {
      ok: false,
      text: "",
      error: error.name === "AbortError" ? "zhipu_timeout" : error.message || "zhipu_request_failed",
    };
  } finally {
    clearTimeout(timeout);
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      text: "",
      error: payload.error?.message || `zhipu_http_${response.status}`,
    };
  }

  return {
    ok: true,
    text: payload.choices?.[0]?.message?.content || "",
    raw: payload,
  };
}

module.exports = {
  callZhipuChat,
};
