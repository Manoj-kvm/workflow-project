const mongoose = require('mongoose');

const executionSchema = new mongoose.Schema({
  workflow_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  workflow_version: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'failed', 'canceled'],
    default: 'in_progress'
  },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  current_step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step' },
  retries: { type: Number, default: 0 },
  triggered_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  started_at: { type: Date, default: Date.now },
  ended_at: { type: Date }
});

module.exports = mongoose.model('Execution', executionSchema);
