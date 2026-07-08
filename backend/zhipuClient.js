async function callZhipuChat({ apiKey, baseUrl, model, messages, temperature = 0.35 }) {
  if (!apiKey) {
    return {
      ok: false,
      text: "",
      error: "missing_api_key",
    };
  }

  const response = await fetch(baseUrl, {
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
  });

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
