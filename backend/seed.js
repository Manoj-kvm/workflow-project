const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Workflow = require('./models/Workflow');
const Step = require('./models/Step');
const Rule = require('./models/Rule');

dotenv.config();

const seed = async () => {
  try {
    console.log('--- SEEDING ENGINE INITIALIZING ---');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('DATABASE: CONNECTED');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Workflow.deleteMany({}),
      Step.deleteMany({}),
      Rule.deleteMany({})
    ]);
    console.log('ENVIRONMENT: PURGED');

    // 🔐 Hash Password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 👥 Create Users (Mapped to roles specified in requirements)
    const users = await User.insertMany([
      { name: 'System Admin', email: 'admin@example.com', password: hashedPassword, role: 'Admin' },
      { name: 'District Manager', email: 'manager@example.com', password: hashedPassword, role: 'Manager' },
      { name: 'Finance Reviewer', email: 'reviewer@example.com', password: hashedPassword, role: 'Reviewer' },
      { name: 'Field Employee', email: 'employee1@example.com', password: hashedPassword, role: 'Employee' }
    ]);
    const admin = users.find(u => u.role === 'Admin');

    // 🧾 1. Create Core Workflow
    const workflow = await Workflow.create({
      name: 'Expense Approval',
      version: 1,
      is_active: true,
      input_schema: {
        fields: [
          { name: 'amount', type: 'number', required: true },
          { name: 'country', type: 'string', required: true },
          { name: 'priority', type: 'enum', required: true, allowed_values: 'High,Medium,Low' }
        ]
      },
      created_by: admin._id
    });

    // 🔄 2. Define Workflow steps (Sequence: Appr -> Notif -> Appr -> Task)
    const step1 = await Step.create({
      workflow_id: workflow._id,
      name: 'Manager Approval',
      step_type: 'approval',
      order: 1,
      assignee_role: 'Manager'
    });

    const step2 = await Step.create({
      workflow_id: workflow._id,
      name: 'Finance Notification',
      step_type: 'notification',
      order: 2,
      assignee_role: 'Reviewer'
    });

    const step3 = await Step.create({
      workflow_id: workflow._id,
      name: 'CEO Approval',
      step_type: 'approval',
      order: 3,
      assignee_role: 'Admin'
    });

    const step4 = await Step.create({
      workflow_id: workflow._id,
      name: 'Task Rejection',
      step_type: 'task',
      order: 4
    });

    const step5 = await Step.create({
      workflow_id: workflow._id,
      name: 'Task Completion',
      step_type: 'task',
      order: 5
    });

    // ⚙️ 3. Define Logic Rules (Matching exact Example Rules from requirements)
    await Rule.insertMany([
      // Rules for Manager Approval (Step 1)
      {
        step_id: step1._id,
        condition: "data.amount > 100 && data.country == 'US' && data.priority == 'High'",
        next_step_id: step2._id,
        priority: 1
      },
      {
        step_id: step1._id,
        condition: "data.amount <= 100",
        next_step_id: step3._id,
        priority: 2
      },
      {
        step_id: step1._id,
        condition: "data.priority == 'Low' && data.country != 'US'",
        next_step_id: step4._id,
        priority: 3
      },
      {
        step_id: step1._id,
        condition: 'DEFAULT',
        next_step_id: step4._id,
        priority: 4
      },

      // Rules for Finance Notification (Step 2)
      {
        step_id: step2._id,
        condition: 'DEFAULT',
        next_step_id: step3._id,
        priority: 1
      },

      // Rules for CEO Approval (Step 3)
      {
        step_id: step3._id,
        condition: 'DEFAULT',
        next_step_id: step5._id,
        priority: 1
      }
    ]);

    // 🚀 Set Start Step
    workflow.start_step_id = step1._id;
    await workflow.save();

    console.log('\n✅ ARCHITECTURE SYNCHRONIZED SUCCESSFULLY');
    console.log('🔑 CREDENTIALS FOR TESTING:');
    console.log('Admin    | admin@example.com / password123');
    console.log('Manager  | manager@example.com / password123');
    console.log('Reviewer | reviewer@example.com / password123');
    
    process.exit();
  } catch (error) {
    console.error('❌ SEEDING CRITICAL ERROR:', error.message);
    process.exit(1);
  }
};

seed();