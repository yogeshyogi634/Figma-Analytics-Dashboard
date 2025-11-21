const express = require('express');

const router = express.Router();

// Simple test endpoint
router.get('/simple', (req, res) => {
  res.json({
    success: true,
    message: "Backend is working without authentication!",
    timestamp: new Date().toISOString(),
    endpoints: {
      analytics: "/api/analytics",
      projects: "/api/projects", 
      components: "/api/components",
      figma: "/api/figma"
    }
  });
});

// Test POST endpoint
router.post('/data', (req, res) => {
  res.json({
    success: true,
    message: "Data received successfully!",
    received: req.body,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;