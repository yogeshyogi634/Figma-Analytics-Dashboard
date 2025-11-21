const express = require('express');
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addTeamMember,
  updateTeamMemberRole,
  removeTeamMember,
  getProjectStats
} = require('../controllers/projectController');

const router = express.Router();

// Project routes
router.route('/')
  .get(getProjects)
  .post(createProject);

router.route('/:id')
  .get(getProject)
  .put(updateProject)
  .delete(deleteProject);

// Project statistics
router.get('/:id/stats', getProjectStats);

// Team member management
router.route('/:id/members')
  .post(addTeamMember);

router.route('/:id/members/:userId')
  .put(updateTeamMemberRole)
  .delete(removeTeamMember);

module.exports = router;