const express = require('express');
const {
  createComponent,
  getComponents,
  getComponent,
  updateComponent,
  deleteComponent,
  getComponentAnalytics,
  updateComponentUsage
} = require('../controllers/componentController');

const router = express.Router();

// Component analytics
router.get('/analytics', getComponentAnalytics);

// Component routes
router.route('/')
  .get(getComponents)
  .post(createComponent);

router.route('/:id')
  .get(getComponent)
  .put(updateComponent)
  .delete(deleteComponent);

// Update component usage statistics
router.patch('/:id/usage', updateComponentUsage);

module.exports = router;