const express = require('express');
const Workflow = require('../models/Workflow');
const Step = require('../models/Step');
const Rule = require('../models/Rule');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// --------------------------------------------------------------------------
// INDIVIDUAL STEP ROUTES (PUT /api/steps/:id)
// --------------------------------------------------------------------------

// @desc Update step
router.put('/:id', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, step_type, order, metadata, assignee_role } = req.body;
    const step = await Step.findById(req.params.id);
    if (!step) return res.status(404).json({ message: 'Step not found' });

    step.name = name || step.name;
    step.step_type = step_type || step.step_type;
    step.order = (order !== undefined) ? order : step.order;
    step.metadata = metadata || step.metadata;
    step.assignee_role = assignee_role || step.assignee_role;
    step.updatedAt = Date.now();

    const updatedStep = await step.save();
    res.json(updatedStep);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Delete step
router.delete('/:id', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const step = await Step.findByIdAndDelete(req.params.id);
    if (!step) return res.status(404).json({ message: 'Step not found' });
    
    await Rule.deleteMany({ step_id: req.params.id });
    await Workflow.findOneAndUpdate({ start_step_id: req.params.id }, { start_step_id: null });

    res.json({ message: 'Step removed and rules cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --------------------------------------------------------------------------
// NESTED RULE ROUTES (POST /api/steps/:step_id/rules)
// --------------------------------------------------------------------------

// @desc Add rule to a step
router.post('/:step_id/rules', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { condition, next_step_id, priority } = req.body;
    const step = await Step.findById(req.params.step_id);
    if (!step) return res.status(404).json({ message: 'Step not found' });

    const rule = await Rule.create({
      step_id: req.params.step_id,
      condition,
      next_step_id,
      priority
    });
    res.status(201).json(rule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get all rules for a step
router.get('/:step_id/rules', protect, async (req, res) => {
  try {
    const rules = await Rule.find({ step_id: req.params.step_id }).sort({ priority: 1 });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
