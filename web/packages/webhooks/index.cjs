const { unwrapWebhook } = require("@whop/sdk/helpers");

class WebhookRequestError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

// Accept the original single secret and any additional secrets listed in
// WHOP_WEBHOOK_SECRETS (comma-separated). Each Whop webhook has its own
// signing secret, so one ingress can only verify several businesses when
// every secret is configured.
function configuredSecrets() {
  const values = [
    process.env.WHOP_WEBHOOK_SECRET,
    ...(process.env.WHOP_WEBHOOK_SECRETS || "").split(","),
  ];
  const secrets = [];
  for (const value of values) {
    const trimmed = (value || "").trim();
    if (trimmed && !trimmed.includes("xxxxx") && !secrets.includes(trimmed)) {
      secrets.push(trimmed);
    }
  }
  return secrets;
}

async function readWhopWebhook(request) {
  const secrets = configuredSecrets();
  if (secrets.length === 0) {
    throw new WebhookRequestError("Webhook is not configured", 503);
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > 1048576) {
    throw new WebhookRequestError("Payload too large", 413);
  }
  const headers = Object.fromEntries(request.headers);
  let body;
  for (const key of secrets) {
    try {
      body = unwrapWebhook(raw, { headers, key });
      break;
    } catch {
      // Try the next configured secret.
    }
  }
  if (!body) {
    throw new WebhookRequestError("Invalid signature", 401);
  }
  // Never infer a legacy envelope or normalize arbitrary event names.
  if (!body || body.api_version !== "v1" || typeof body.type !== "string" ||
    !/^[a-z_]+(\.[a-z_]+)+$/.test(body.type) ||
    typeof body.id !== "string" || body.id !== request.headers.get("webhook-id") ||
    !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    throw new WebhookRequestError("Malformed v1 event", 400);
  }
  return body;
}

module.exports = { readWhopWebhook, WebhookRequestError };
