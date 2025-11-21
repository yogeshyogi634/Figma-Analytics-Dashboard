const express = require("express");
const {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
  getDashboard,
  compareProjects,
  exportAnalytics,
} = require("../controllers/analyticsController");

const router = express.Router();

// Analytics routes
router.route("/").get(getAnalyses).post(createAnalysis);

router.get("/dashboard", getDashboard);
router.get("/compare", compareProjects);
router.get("/export", exportAnalytics);

router.route("/:id").get(getAnalysis).delete(deleteAnalysis);

module.exports = router;
