const express = require('express');
const {
  processFigmaAnalysis,
  getFigmaFileInfo,
  validateFigmaUrl,
  getFigmaIntegrationStatus
} = require('../controllers/figmaController');

const router = express.Router();

// Figma integration routes
router.post('/analyze', processFigmaAnalysis);
router.post('/validate-url', validateFigmaUrl);
router.get('/status', getFigmaIntegrationStatus);
router.get('/file/:fileId', getFigmaFileInfo);

module.exports = router;