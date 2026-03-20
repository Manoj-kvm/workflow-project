const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  execution_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Execution', required: true },
  step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step' },
  step_name: { type: String },
  step_type: { type: String },
  evaluated_rules: [
    {
      rule: { type: String },
      result: { type: Boolean }
    }
  ],
  selected_next_step: { type: mongoose.Schema.Types.ObjectId, ref: 'Step' },
  status: { type: String, enum: ['completed', 'failed', 'pending'], default: 'completed' },
  approver_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  error_message: { type: String },
  started_at: { type: Date, default: Date.now },
  ended_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
