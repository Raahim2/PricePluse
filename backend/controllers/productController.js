const Product = require("../models/Product");
const { parseAmazonUrl, scrapeAmazonProduct } = require("../services/firecrawlService");

// GET /api/products
async function getMyProducts(req, res, next) {
  try {
    const products = await Product.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
}

// POST /api/products  (Track a new Amazon URL via Firecrawl)
async function trackProduct(req, res, next) {
  try {
    const { url, targetPrice } = req.body;

    if (!url) {
      const err = new Error("Amazon product URL is required");
      err.statusCode = 400;
      return next(err);
    }

    let parsedTarget = null;
    if (targetPrice !== undefined && targetPrice !== null && targetPrice !== "") {
      parsedTarget = Number(targetPrice);
      if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
        const err = new Error("Target price must be a positive number");
        err.statusCode = 400;
        return next(err);
      }
    }

    const { asin, domain, normalizedUrl } = parseAmazonUrl(url);

    const existing = await Product.findOne({ user: req.user._id, asin });
    if (existing) {
      const err = new Error(`ASIN ${asin} is already in your watchlist`);
      err.statusCode = 409;
      return next(err);
    }

    const scraped = await scrapeAmazonProduct(normalizedUrl, domain);
    const now = new Date();

    const product = await Product.create({
      user: req.user._id,
      asin,
      url: normalizedUrl,
      title: scraped.title,
      image: scraped.image,
      currency: scraped.currency,
      currentPrice: scraped.price,
      lowestPrice: scraped.price,
      highestPrice: scraped.price,
      targetPrice: parsedTarget,
      priceHistory: [{ price: scraped.price, checkedAt: now }],
      lastCheckedAt: now,
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

// POST /api/products/:id/refresh  (Fetch live price again via Firecrawl)
async function refreshProductPrice(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user._id });
    if (!product) {
      const err = new Error("Tracked product not found");
      err.statusCode = 404;
      return next(err);
    }

    const domain = product.url.includes("amazon.com") ? "amazon.com" : "amazon.in";
    const scraped = await scrapeAmazonProduct(product.url, domain);
    const now = new Date();

    product.title = scraped.title || product.title;
    if (scraped.image) product.image = scraped.image;
    product.currentPrice = scraped.price;
    product.lowestPrice = Math.min(product.lowestPrice, scraped.price);
    product.highestPrice = Math.max(product.highestPrice, scraped.price);
    product.priceHistory.push({ price: scraped.price, checkedAt: now });
    product.lastCheckedAt = now;

    await product.save();
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/products/:id  (Remove tracking for logged-in user)
async function removeTrackedProduct(req, res, next) {
  try {
    const deleted = await Product.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      const err = new Error("Tracked product not found");
      err.statusCode = 404;
      return next(err);
    }

    res.json({
      success: true,
      message: "Product removed from watchlist",
      id: deleted._id,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyProducts,
  trackProduct,
  refreshProductPrice,
  removeTrackedProduct,
};