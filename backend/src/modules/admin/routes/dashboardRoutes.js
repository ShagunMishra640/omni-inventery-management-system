const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getDashboardDetails,
} = require("../controllers/dashboardController");

// GET Dashboard Data
router.get("/", getDashboardStats);

// API ROUTE
router.get("/stats", getDashboardStats);
router.get("/charts-and-orders", getDashboardDetails);

module.exports = router;
