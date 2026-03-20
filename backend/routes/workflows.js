const express = require('express');
const Workflow = require('../models/Workflow');
const Step = require('../models/Step');
const Rule = require('../models/Rule');
const Execution = require('../models/Execution');
const ActivityLog = require('../models/ActivityLog');
const { protect, authorize } = require('../middleware/auth');
const { moveToNextStep } = require('./executions'); // I'll export this from executions or refactor

const router = express.Router();

// @desc Create a new workflow
router.post('/', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, is_active, input_schema } = req.body;
    const workflow = await Workflow.create({
      name,
      is_active,
      input_schema,
      created_by: req.user._id
    });
    res.status(201).json(workflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get all workflows
router.get('/', protect, async (req, res) => {
  try {
    const workflows = await Workflow.find().populate('created_by', 'name email');
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get workflow by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Update workflow
router.put('/:id', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, is_active, input_schema, start_step_id } = req.body;
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    workflow.name = name || workflow.name;
    workflow.is_active = is_active !== undefined ? is_active : workflow.is_active;
    workflow.input_schema = input_schema || workflow.input_schema;
    workflow.start_step_id = start_step_id || workflow.start_step_id;
    workflow.updatedAt = Date.now();
    workflow.version += 1;

    const updatedWorkflow = await workflow.save();
    res.json(updatedWorkflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Delete workflow
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const workflow = await Workflow.findByIdAndDelete(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    
    const steps = await Step.find({ workflow_id: req.params.id });
    const stepIds = steps.map(s => s._id);
    await Rule.deleteMany({ step_id: { $in: stepIds } });
    await Step.deleteMany({ workflow_id: req.params.id });
    
    res.json({ message: 'Workflow, steps, and rules removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --------------------------------------------------------------------------
// STEPS SUB-ROUTES (POST /api/workflows/:id/steps)
// --------------------------------------------------------------------------

// @desc Add a step to a workflow
router.post('/:workflow_id/steps', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, step_type, order, metadata, assignee_role } = req.body;
    const workflow = await Workflow.findById(req.params.workflow_id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    const step = await Step.create({
      workflow_id: req.params.workflow_id,
      name,
      step_type,
      order,
      metadata,
      assignee_role
    });

    if (!workflow.start_step_id) {
      workflow.start_step_id = step._id;
      await workflow.save();
    }

    res.status(201).json(step);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get all steps for a workflow
router.get('/:workflow_id/steps', protect, async (req, res) => {
  try {
    const steps = await Step.find({ workflow_id: req.params.workflow_id }).sort({ order: 1 });
    res.json(steps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --------------------------------------------------------------------------
// EXECUTION SUB-ROUTES (POST /api/workflows/:id/execute)
// --------------------------------------------------------------------------

// @desc Start a workflow execution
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

    // Start movement logic (imported or defined locally)
    const { moveToNextStep } = require('./executions'); 
    const startStep = await Step.findById(workflow.start_step_id);
    if (startStep && (startStep.step_type === 'task' || startStep.step_type === 'notification')) {
      await moveToNextStep(execution._id);
    }

    res.status(201).json(execution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
