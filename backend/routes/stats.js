const express = require('express');
const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const Step = require('../models/Step');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc Get dashboard stats
// @route GET /api/stats
router.get('/', protect, async (req, res) => {
  try {
    const workflowCount = await Workflow.countDocuments();
    const executionCount = await Execution.countDocuments();
    const inProgressCount = await Execution.countDocuments({ status: 'in_progress' });
    const completedCount = await Execution.countDocuments({ status: 'completed' });
    const failedCount = await Execution.countDocuments({ status: 'failed' });

    // Pending tasks for current user role
    const allInProgress = await Execution.find({ status: 'in_progress' }).populate('current_step_id');
    const myPendingTasksCount = allInProgress.filter(exe => 
      exe.current_step_id && exe.current_step_id.assignee_role === req.user.role
    ).length;

    // Recent activities (simplified)
    const recentExecutions = await Execution.find()
      .populate('workflow_id', 'name')
      .sort({ started_at: -1 })
      .limit(5);

    res.json({
      totalWorkflows: workflowCount,
      totalExecutions: executionCount,
      inProgress: inProgressCount,
      completed: completedCount,
      failed: failedCount,
      myPendingTasks: myPendingTasksCount,
      recentExecutions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
