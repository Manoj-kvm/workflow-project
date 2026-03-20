const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema({
  step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', required: true },
  condition: { type: String, default: 'DEFAULT' }, // String version of condition for rule engine
  next_step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step' },
  priority: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rule', ruleSchema);
