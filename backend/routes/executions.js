const express = require('express');
const Workflow = require('../models/Workflow');
const Step = require('../models/Step');
const Rule = require('../models/Rule');
const Execution = require('../models/Execution');
const ActivityLog = require('../models/ActivityLog');
const { protect, authorize } = require('../middleware/auth');
const { evaluateCondition } = require('../utils/ruleEngine');

const router = express.Router();

// Logic to move to next step
const moveToNextStep = async (execution_id) => {
  const execution = await Execution.findById(execution_id);
  if (!execution || execution.status === 'completed' || execution.status === 'failed') return;

  const currentStep = await Step.findById(execution.current_step_id);
  if (!currentStep) return;

  const rules = await Rule.find({ step_id: currentStep._id }).sort({ priority: 1 });
  
  let nextStepId = null;
  const evaluationLogs = [];

  for (const rule of rules) {
    const isMatch = evaluateCondition(rule.condition, execution.data);
    evaluationLogs.push({ rule: rule.condition, result: isMatch });
    if (isMatch) {
      nextStepId = rule.next_step_id;
      break;
    }
  }

  const activityLog = await ActivityLog.create({
    execution_id: execution._id,
    step_id: currentStep._id,
    step_name: currentStep.name,
    step_type: currentStep.step_type,
    evaluated_rules: evaluationLogs,
    selected_next_step: nextStepId,
    status: (nextStepId || currentStep.step_type === 'task') ? 'completed' : 'pending',
    started_at: Date.now(),
    ended_at: Date.now()
  });

  if (nextStepId) {
    execution.current_step_id = nextStepId;
    await execution.save();
    
    const nextStep = await Step.findById(nextStepId);
    if (nextStep && (nextStep.step_type === 'task' || nextStep.step_type === 'notification')) {
      await moveToNextStep(execution._id);
    }
  } else {
    execution.status = 'completed';
    execution.ended_at = Date.now();
    await execution.save();
  }
};

// @desc Start a workflow
router.post('/:workflow_id/execute', protect, async (req, res) => {
  try {
    const { data } = req.body;
    const workflow = await Workflow.findById(req.params.workflow_id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    if (!workflow.start_step_id) return res.status(400).json({ message: 'Workflow has no start step' });

    const execution = await Execution.create({
      workflow_id: workflow._id,
      workflow_version: workflow.version,
      status: 'in_progress',
      data: data || {},
      current_step_id: workflow.start_step_id,
      triggered_by: req.user._id
    });

    const startStep = await Step.findById(workflow.start_step_id);
    if (startStep && (startStep.step_type === 'task' || startStep.step_type === 'notification')) {
      await moveToNextStep(execution._id);
    }

    res.status(201).json(execution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get execution status & logs
router.get('/:id', protect, async (req, res) => {
  try {
    const execution = await Execution.findById(req.params.id)
      .populate('workflow_id', 'name')
      .populate('current_step_id', 'name step_type');
    
    if (!execution) return res.status(404).json({ message: 'Execution not found' });
    const logs = await ActivityLog.find({ execution_id: execution._id }).sort({ started_at: 1 });
    res.json({ execution, logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Approve / Reject step
router.post('/:id/approve', protect, async (req, res) => {
  try {
    const { action, dataUpdate } = req.body;
    const execution = await Execution.findById(req.params.id);
    if (!execution) return res.status(404).json({ message: 'Execution not found' });

    if (dataUpdate) {
      execution.data = { ...execution.data, ...dataUpdate };
      await execution.save();
    }

    await moveToNextStep(execution._id);
    res.json({ message: 'Step processed', execution });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Cancel execution
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const execution = await Execution.findById(req.params.id);
    if (!execution) return res.status(404).json({ message: 'Execution not found' });
    
    execution.status = 'failed';
    execution.ended_at = Date.now();
    await execution.save();
    
    await ActivityLog.create({
      execution_id: execution._id,
      step_name: 'System',
      step_type: 'automated',
      status: 'failed',
      evaluated_rules: [{ rule: 'User Action', result: true }],
      message: 'Workflow execution cancelled by user'
    });

    res.json({ message: 'Execution cancelled', execution });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Retry failed step
router.post('/:id/retry', protect, async (req, res) => {
  try {
    const execution = await Execution.findById(req.params.id);
    if (!execution) return res.status(404).json({ message: 'Execution not found' });
    
    execution.status = 'in_progress';
    execution.ended_at = null;
    await execution.save();
    
    await moveToNextStep(execution._id);
    res.json({ message: 'Retrying step...', execution });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get all executions
router.get('/', protect, async (req, res) => {
  try {
    const executions = await Execution.find().populate('workflow_id', 'name').sort({ started_at: -1 });
    res.json(executions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = { router, moveToNextStep };
