const express = require("express");
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} = require("../controllers/orderController");
const adminAuth = require("../middleware/adminAuth");

router.post("/", createOrder);
router.get("/", adminAuth, getAllOrders);
router.put("/:id/status", adminAuth, updateOrderStatus);
router.get("/track", require("../controllers/orderController").trackOrder);
router.delete("/:id",adminAuth,deleteOrder);

module.exports = router;
