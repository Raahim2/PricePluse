function parseAmazonUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    const err = new Error("Please provide a valid URL");
    err.statusCode = 400;
    throw err;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    const err = new Error("Only http/https URLs are supported");
    err.statusCode = 400;
    throw err;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "amazon.in" && host !== "amazon.com") {
    const err = new Error("Only amazon.in and amazon.com product URLs are supported");
    err.statusCode = 400;
    throw err;
  }

  const match = parsed.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
  if (!match) {
    const err = new Error("Could not find a 10-character Amazon ASIN (/dp/ASIN) in the URL");
    err.statusCode = 400;
    throw err;
  }

  const asin = match[1].toUpperCase();
  return {
    asin,
    domain: host,
    normalizedUrl: `https://www.${host}/dp/${asin}`,
  };
}

async function scrapeAmazonProduct(normalizedUrl, domain = "amazon.in") {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    const err = new Error("FIRECRAWL_API_KEY is missing in backend/.env");
    err.statusCode = 500;
    throw err;
  }

  const location =
    domain === "amazon.com"
      ? { country: "US", languages: ["en-US"] }
      : { country: "IN", languages: ["en-IN"] };

  const response = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(35000),
    body: JSON.stringify({
      url: normalizedUrl,
      maxAge: 0,
      location,
      formats: [
        {
          type: "json",
          prompt:
            "Extract the Amazon product title, current selling price as a numeric value without currency symbol or commas, currency code (e.g. INR or USD), and main product image URL.",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              price: { type: "number" },
              currency: { type: "string" },
              image: { type: "string" },
            },
            required: ["title", "price"],
          },
        },
      ],
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || !payload.success) {
    const err = new Error(payload.error || `Firecrawl scrape failed (${response.status})`);
    err.statusCode = 502;
    throw err;
  }

  const extracted = payload.data?.json || {};
  const rawPrice = extracted.price;
  const numericPrice =
    typeof rawPrice === "number"
      ? rawPrice
      : Number(String(rawPrice || "").replace(/[^0-9.]/g, ""));

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    const err = new Error("Could not extract a valid live price from this Amazon page");
    err.statusCode = 502;
    throw err;
  }

  return {
    title: String(extracted.title || payload.data?.metadata?.title || "Amazon Product").trim(),
    price: Math.round(numericPrice * 100) / 100,
    currency: String(extracted.currency || (domain === "amazon.com" ? "USD" : "INR")).toUpperCase(),
    image: typeof extracted.image === "string" ? extracted.image.trim() : "",
  };
}

module.exports = { parseAmazonUrl, scrapeAmazonProduct };