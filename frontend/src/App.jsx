import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import WorkflowList from './pages/WorkflowList';
import WorkflowEditor from './pages/WorkflowEditor';
import ExecutionList from './pages/ExecutionList';
import ExecutionView from './pages/ExecutionView';
import ExecutionLauncher from './pages/ExecutionLauncher';
import TaskList from './pages/TaskList';
import UserList from './pages/UserList';
import Settings from './pages/Settings';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <div className="w-20 h-20 border-8 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Authentication routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Main Operational Interface */}
          <Route path="/" element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }>
            <Route index element={<Dashboard />} />
            {/* Direct aliases for common paths to prevent blank pages */}
            <Route path="dashboard" element={<Navigate to="/" replace />} />
            
            {/* Workflow Management Lifecycle */}
            <Route path="workflows" element={<WorkflowList />} />
            <Route path="workflows/new" element={<WorkflowEditor />} />
            <Route path="workflows/:id" element={<WorkflowEditor />} />
            <Route path="workflows/:id/execute" element={<ExecutionLauncher />} />
            
            {/* Operational Oversight */}
            <Route path="tasks" element={<TaskList />} />
            <Route path="executions" element={<ExecutionList />} />
            <Route path="executions/:id" element={<ExecutionView />} />
            
            {/* Personnel & Configuration (Admin only typically) */}
            <Route path="users" element={<UserList />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          
          {/* 404 Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
