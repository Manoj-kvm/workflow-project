const express = require('express');
const Execution = require('../models/Execution');
const Step = require('../models/Step');
const ActivityLog = require('../models/ActivityLog');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc Get pending tasks for a user
// @route GET /api/tasks
router.get('/', protect, async (req, res) => {
  try {
    // Find executions in progress
    const inProgressExecutions = await Execution.find({ status: 'in_progress' })
      .populate('workflow_id', 'name')
      .populate('current_step_id');
    
    // Filter tasks by user role
    const pendingTasks = inProgressExecutions.filter(exe => {
      return exe.current_step_id && exe.current_step_id.assignee_role === req.user.role;
    });

    res.json(pendingTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
