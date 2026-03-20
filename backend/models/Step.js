const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  workflow_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  name: { type: String, required: true },
  step_type: {
    type: String,
    enum: ['task', 'approval', 'notification'],
    required: true
  },
  order: { type: Number, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  assignee_role: {
    type: String,
    enum: ['Admin', 'Manager', 'Reviewer', 'Employee'],
    default: 'Employee'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Step', stepSchema);
