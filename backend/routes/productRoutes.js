const express = require("express");
const {
  getMyProducts,
  trackProduct,
  refreshProductPrice,
  removeTrackedProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // Every product route requires a valid logged-in user

router.get("/", getMyProducts);
router.post("/", trackProduct);
router.post("/:id/refresh", refreshProductPrice);
router.delete("/:id", removeTrackedProduct);

module.exports = router;