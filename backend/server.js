const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { protect } = require('./middleware/auth');

dotenv.config();
console.log('--- SYSTEM INITIALIZING ---');
console.log('ENVIRONMENT LOADED');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'https://workflow-project-psi.vercel.app/login'
}));
app.use(express.json());

// Main Resource Routers
console.log('LOADING ROUTE CONTROLLERS...');
const authRoutes = require('./routes/auth');
const workflowRoutes = require('./routes/workflows');
const stepRoutes = require('./routes/steps');
const ruleRoutes = require('./routes/rules');
const executionRoutes = require('./routes/executions');
const statRoutes = require('./routes/stats');
const taskRoutes = require('./routes/tasks');

// Standard API Mounting (/api/...)
app.use('/api/auth', authRoutes.router);
app.use('/api/workflows', workflowRoutes);
app.use('/api/steps', stepRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/executions', executionRoutes.router);
app.use('/api/stats', statRoutes);
app.use('/api/tasks', taskRoutes);

// ROOT LEVEL ENDPOINTS
app.post('/register', authRoutes.registerUser);
app.post('/login', authRoutes.loginUser);
app.get('/users', protect, authRoutes.getUsers);

// Basic Route
app.get('/', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'SECURED' : 'PENDING/FAILED';
  res.send({ 
    status: 'active', 
    database: dbStatus,
    platform: 'Hallez.IO Workflow Engine' 
  });
});

// Database connection with optimized timeout
console.log('ESTABLISHING DATABASE CONNECTION...');
mongoose.set('strictQuery', false);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000, // Fail fast if DB down
            socketTimeoutMS: 45000,
        });
        console.log('DATABASE: SECURED');
    } catch (err) {
        console.error('CRITICAL: DATABASE CONNECTION FAILURE - ', err.message);
    }
};

// Start Server Independently to handle health checks
app.listen(PORT, '0.0.0.0', () => {
  console.log(`--- ENGINE OPERATIONAL: PORT ${PORT} ---`);
  console.log(`--- ACCESS AT http://localhost:${PORT} ---`);
  connectDB(); // Async connection
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send({ message: 'Internal Engine Error', error: err.message });
});

module.exports = app;
