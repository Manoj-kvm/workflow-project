const express = require('express');
const Rule = require('../models/Rule');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// --------------------------------------------------------------------------
// INDIVIDUAL RULE ROUTES (PUT /api/rules/:id)
// --------------------------------------------------------------------------

// @desc Update rule
router.put('/:id', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const { condition, next_step_id, priority, step_id } = req.body;
    const rule = await Rule.findById(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Rule not found' });

    rule.condition = condition || rule.condition;
    rule.next_step_id = (next_step_id !== undefined) ? next_step_id : rule.next_step_id;
    rule.priority = (priority !== undefined) ? priority : rule.priority;
    rule.step_id = step_id || rule.step_id;
    rule.updatedAt = Date.now();

    const updatedRule = await rule.save();
    res.json(updatedRule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Delete rule
router.delete('/:id', protect, authorize('Admin', 'Manager'), async (req, res) => {
  try {
    const rule = await Rule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    res.json({ message: 'Rule removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
