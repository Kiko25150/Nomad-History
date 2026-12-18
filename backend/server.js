import "dotenv/config";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;
const membershipPlans = {
  weekly: { durationDays: 7, priceMnt: 7500 },
  monthly: { durationDays: 30, priceMnt: 25900 },
  yearly: { durationDays: 365, priceMnt: 305000 },
};
const qpayBaseUrl = (process.env.QPAY_BASE_URL || "https://merchant-sandbox.qpay.mn").replace(/\/+$/, "");
let qpayToken;
let qpayTokenExpiresAt = 0;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

function createRateLimiter(maximumRequests, windowMs) {
  const requests = new Map();
  return (request, response, next) => {
    const now = Date.now();
    const key = request.ip || request.socket.remoteAddress || "unknown";
    let entry = requests.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      requests.set(key, entry);
    }
    if (entry.count >= maximumRequests) {
      response.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      response.status(429).json({ error: "Too many payment requests. Please try again shortly." });
      return;
    }
    entry.count += 1;
    if (requests.size > 10000) {
      for (const [address, limit] of requests) {
        if (now >= limit.resetAt) requests.delete(address);
      }
    }
    next();
  };
}

const limitInvoiceRequests = createRateLimiter(5, 60000);
const limitPaymentChecks = createRateLimiter(30, 60000);

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", supabaseConfigured: Boolean(supabase) });
});

app.get("/api/membership-plans", (_request, response) => {
  response.json({
    plans: [
      { id: "weekly", durationDays: 7, priceMnt: 7500, priceUsdCents: 500 },
      { id: "monthly", durationDays: 30, priceMnt: 25900, priceUsdCents: 1700 },
      { id: "yearly", durationDays: 365, priceMnt: 305000, priceUsdCents: 10000 },
    ],
  });
});

function getQpayConfig() {
  const { QPAY_CLIENT_ID, QPAY_CLIENT_SECRET, QPAY_INVOICE_CODE, QPAY_CALLBACK_URL } = process.env;
  if (!QPAY_CLIENT_ID || !QPAY_CLIENT_SECRET || !QPAY_INVOICE_CODE || !QPAY_CALLBACK_URL) {
    return null;
  }
  const qpayUrl = new URL(qpayBaseUrl);
  const callbackUrl = new URL(QPAY_CALLBACK_URL);
  if (
    qpayUrl.protocol !== "https:" ||
    !["merchant.qpay.mn", "merchant-sandbox.qpay.mn"].includes(qpayUrl.hostname) ||
    callbackUrl.protocol !== "https:"
  ) {
    const error = new Error("QPay URLs must use HTTPS and a supported QPay merchant host.");
    error.status = 503;
    throw error;
  }
  return {
    clientId: QPAY_CLIENT_ID,
    clientSecret: QPAY_CLIENT_SECRET,
    invoiceCode: QPAY_INVOICE_CODE,
    callbackUrl: QPAY_CALLBACK_URL,
  };
}

function hashCheckoutToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function hasCheckoutToken(expectedHash, token) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(expectedHash || "")) return false;
  const actualHash = Buffer.from(hashCheckoutToken(token), "hex");
  const storedHash = Buffer.from(expectedHash, "hex");
  return actualHash.length === storedHash.length && timingSafeEqual(actualHash, storedHash);
}

async function qpayRequest(path, { method = "GET", body, authorization } = {}) {
  const response = await fetch(`${qpayBaseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(authorization ? { Authorization: authorization } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("QPay request failed:", response.status, payload?.message || payload?.error || "Unexpected response");
    const error = new Error("QPay service could not complete the request.");
    error.status = 502;
    throw error;
  }
  return payload;
}

async function getQpayAccessToken() {
  if (qpayToken && Date.now() < qpayTokenExpiresAt) return qpayToken;
  const config = getQpayConfig();
  if (!config) {
    const error = new Error("QPay is not configured on the server.");
    error.status = 503;
    throw error;
  }
  const basicAuth = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64");
  const tokenData = await qpayRequest("/v2/auth/token", {
    method: "POST",
    authorization: `Basic ${basicAuth}`,
  });
  if (!tokenData?.access_token) {
    const error = new Error("QPay did not return an access token.");
    error.status = 502;
    throw error;
  }
  qpayToken = tokenData.access_token;
  qpayTokenExpiresAt = Date.now() + Math.max(60, Number(tokenData.expires_in) || 300) * 1000 - 30000;
  return qpayToken;
}

async function updatePaymentStatus(order) {
  const accessToken = await getQpayAccessToken();
  const result = await qpayRequest("/v2/payment/check", {
    method: "POST",
    authorization: `Bearer ${accessToken}`,
    body: { object_type: "INVOICE", object_id: order.qpay_invoice_id },
  });
  const paidAmount = Number(result?.paid_amount) || 0;
  const isPaid = Number(result?.count) > 0 && paidAmount >= order.amount_mnt;
  if (!isPaid || order.status === "paid") {
    return { paid: order.status === "paid", paidAmount, expiresAt: order.membership_expires_at };
  }

  const expiresAt = new Date(Date.now() + membershipPlans[order.plan_id].durationDays * 86400000).toISOString();
  const { error } = await supabase
    .from("membership_payments")
    .update({ status: "paid", paid_amount_mnt: paidAmount, paid_at: new Date().toISOString(), membership_expires_at: expiresAt })
    .eq("id", order.id);
  if (error) throw error;
  return { paid: true, paidAmount, expiresAt };
}

app.post("/api/payments/qpay/invoice", limitInvoiceRequests, async (request, response, next) => {
  try {
    if (!supabase) {
      response.status(503).json({ error: "Membership payments require server-side Supabase configuration." });
      return;
    }
    const config = getQpayConfig();
    if (!config) {
      response.status(503).json({ error: "QPay merchant settings are not configured on the server." });
      return;
    }

    const { planId, email, phone } = request.body || {};
    const plan = membershipPlans[planId];
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedPhone = typeof phone === "string" ? phone.replace(/[\s()-]/g, "") : "";
    if (!plan || normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      response.status(400).json({ error: "Choose a plan and enter a valid email address." });
      return;
    }
    if (!/^\+?[0-9]{8,15}$/.test(normalizedPhone)) {
      response.status(400).json({ error: "Enter a valid phone number, including the country code if needed." });
      return;
    }

    const orderId = randomUUID();
    const checkoutToken = randomBytes(32).toString("hex");
    const senderInvoiceNo = `NH-${orderId}`;
    const { error: insertError } = await supabase.from("membership_payments").insert({
      id: orderId,
      plan_id: planId,
      email: normalizedEmail,
      phone: normalizedPhone,
      sender_invoice_no: senderInvoiceNo,
      amount_mnt: plan.priceMnt,
      checkout_token_hash: hashCheckoutToken(checkoutToken),
      status: "creating",
    });
    if (insertError) throw insertError;

    try {
      const accessToken = await getQpayAccessToken();
      const invoice = await qpayRequest("/v2/invoice", {
        method: "POST",
        authorization: `Bearer ${accessToken}`,
        body: {
          invoice_code: config.invoiceCode,
          sender_invoice_no: senderInvoiceNo,
          invoice_receiver_code: "terminal",
          invoice_description: `Nomad History ${planId} membership`,
          amount: plan.priceMnt,
          callback_url: config.callbackUrl,
        },
      });
      if (!invoice?.invoice_id || (!invoice.qr_image && !invoice.qr_text)) {
        throw new Error("QPay returned an incomplete invoice.");
      }

      const { error: updateError } = await supabase
        .from("membership_payments")
        .update({ qpay_invoice_id: String(invoice.invoice_id), status: "pending" })
        .eq("id", orderId);
      if (updateError) throw updateError;

      const paymentLinks = Array.isArray(invoice.urls)
        ? invoice.urls
            .filter((item) => typeof item?.link === "string" && item.link.startsWith("https://"))
            .map(({ name, description, link }) => ({ name, description, link }))
        : [];
      response.status(201).json({
        checkoutId: orderId,
        checkoutToken,
        amountMnt: plan.priceMnt,
        qrImage: invoice.qr_image || null,
        qrText: invoice.qr_text || null,
        paymentLinks,
      });
    } catch (error) {
      const { error: failureUpdateError } = await supabase
        .from("membership_payments")
        .update({ status: "failed" })
        .eq("id", orderId);
      if (failureUpdateError) console.error("Could not mark failed QPay invoice:", failureUpdateError);
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

app.post("/api/payments/qpay/status", limitPaymentChecks, async (request, response, next) => {
  try {
    if (!supabase) {
      response.status(503).json({ error: "Membership payments require server-side Supabase configuration." });
      return;
    }
    const { checkoutId, checkoutToken } = request.body || {};
    if (typeof checkoutId !== "string" || typeof checkoutToken !== "string") {
      response.status(400).json({ error: "A valid checkout is required." });
      return;
    }

    const { data: order, error } = await supabase
      .from("membership_payments")
      .select("id, plan_id, amount_mnt, qpay_invoice_id, checkout_token_hash, status, membership_expires_at")
      .eq("id", checkoutId)
      .maybeSingle();
    if (error) throw error;
    if (!order || !hasCheckoutToken(order.checkout_token_hash, checkoutToken)) {
      response.status(404).json({ error: "Checkout was not found." });
      return;
    }
    if (!order.qpay_invoice_id) {
      response.status(409).json({ error: "The QPay invoice is not ready yet." });
      return;
    }

    const status = await updatePaymentStatus(order);
    response.json(status);
  } catch (error) {
    next(error);
  }
});

app.all("/api/payments/qpay/callback", limitPaymentChecks, async (request, response, next) => {
  try {
    if (!supabase) {
      response.status(503).json({ error: "Membership payments require server-side Supabase configuration." });
      return;
    }
    const invoiceId = String(request.body?.invoice_id || request.body?.object_id || request.query.invoice_id || "");
    if (!invoiceId) {
      response.status(400).json({ error: "QPay invoice ID is required." });
      return;
    }

    const { data: order, error } = await supabase
      .from("membership_payments")
      .select("id, plan_id, amount_mnt, qpay_invoice_id, status, membership_expires_at")
      .eq("qpay_invoice_id", invoiceId)
      .maybeSingle();
    if (error) throw error;
    if (!order) {
      response.status(404).json({ error: "Membership payment was not found." });
      return;
    }

    await updatePaymentStatus(order);
    response.json({ received: true });
  } catch (error) {
    next(error);
  }
});

app.get("/api/history/leaders", async (_request, response, next) => {
  if (!supabase) {
    response.status(503).json({ error: "Supabase is not configured on the server." });
    return;
  }

  try {
    const { data, error } = await supabase
      .from("historical_figures")
      .select("id, slug, name_mn, name_en, title_mn, title_en, period, summary_mn, summary_en")
      .order("sort_order");
    if (error) throw error;
    response.json({ leaders: data });
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error("API request failed:", error);
  response.status(error.status || 500).json({
    error: error.status ? error.message : "The request could not be completed.",
  });
});

app.listen(port, () => {
  console.log(`Nomad History API listening on http://localhost:${port}`);
});
