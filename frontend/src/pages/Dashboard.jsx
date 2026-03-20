import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, ClipboardList, CheckCircle2, Clock, XCircle, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <motion.div 
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="card flex items-center justify-between shadow-hover transition-all"
  >
    <div>
      <p className="text-sm font-semibold text-slate-500 mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
    </div>
    <div className={`p-4 rounded-2xl ${color}`}>
      <Icon className="w-8 h-8 text-white" />
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get('/api/stats');
        setStats(data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">Command Center</h1>
          <p className="text-lg text-slate-500">Real-time automation insights and monitoring</p>
        </div>
        <div className="flex gap-3">
          <Link to="/workflows/new" className="btn-primary shadow-xl shadow-primary-200/50 flex items-center px-6 font-bold py-3 text-lg">
            Create Workflow
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Workflows" 
          value={stats?.totalWorkflows || 0} 
          icon={ClipboardList} 
          color="bg-primary-500" 
        />
        <StatCard 
          title="Executions" 
          value={stats?.totalExecutions || 0} 
          icon={Activity} 
          color="bg-indigo-500" 
        />
        <StatCard 
          title="In Progress" 
          value={stats?.inProgress || 0} 
          icon={Clock} 
          color="bg-amber-500" 
        />
        <StatCard 
          title="My Action Queue" 
          value={stats?.myPendingTasks || 0} 
          icon={ClipboardList} 
          color="bg-rose-600 animate-pulse-slow" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card h-full min-h-[400px]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Recent Executions</h2>
              <Link to="/executions" className="text-sm font-bold text-primary-600 hover:underline flex items-center">
                View all <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            
            <div className="overflow-x-auto overflow-visible">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 pt-1 font-bold text-slate-500 text-xs uppercase tracking-wider">Workflow</th>
                    <th className="pb-4 pt-1 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                    <th className="pb-4 pt-1 font-bold text-slate-500 text-xs uppercase tracking-wider">Started</th>
                    <th className="pb-4 pt-1 font-bold text-slate-500 text-xs uppercase tracking-wider text-right pr-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats?.recentExecutions?.map((exe) => (
                    <motion.tr 
                      key={exe._id} 
                      whileHover={{ backgroundColor: "rgba(241, 245, 249, 0.5)" }}
                      className="group"
                    >
                      <td className="py-5">
                        <p className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors uppercase tracking-tight italic">{exe.workflow_id?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-400 font-mono">ID: {exe._id.slice(-8).toUpperCase()}</p>
                      </td>
                      <td className="py-5">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex w-fit items-center ring-1 ring-inset ${
                          exe.status === 'completed' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                          exe.status === 'in_progress' ? 'bg-amber-50 text-amber-700 ring-amber-600/20' :
                          exe.status === 'failed' ? 'bg-red-50 text-red-700 ring-red-600/20' :
                          'bg-slate-50 text-slate-700 ring-slate-600/20'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                            exe.status === 'completed' ? 'bg-emerald-500' :
                            exe.status === 'in_progress' ? 'bg-amber-500 animate-pulse' :
                            'bg-red-500'
                          }`} />
                          {exe.status}
                        </span>
                      </td>
                      <td className="py-5 text-sm text-slate-500">
                        {new Date(exe.started_at).toLocaleDateString()}
                      </td>
                      <td className="py-5 text-right pr-2">
                        <Link to={`/executions/${exe._id}`} className="text-primary-600 font-bold hover:text-primary-700 hover:scale-105 transition-all text-sm flex items-center justify-end">
                          Details <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                      </td>
                    </motion.tr>
                  ))}
                  {(!stats?.recentExecutions || stats.recentExecutions.length === 0) && (
                    <tr>
                      <td colSpan="4" className="py-12 text-center text-slate-400 font-medium">No recent executions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card bg-slate-900 text-white overflow-hidden relative">
          <div className="relative z-10 flex flex-col h-full">
            <h2 className="text-xl font-bold mb-6 italic tracking-tight uppercase">System Health</h2>
            <div className="space-y-6 flex-1">
              <div className="space-y-2">
                <div className="flex justify-between text-sm uppercase tracking-widest font-bold opacity-60">
                  <span>Engine Load</span>
                  <span>12%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "12%" }}
                    className="h-full bg-primary-500 shadow-[0_0_15px_rgba(14,165,233,0.5)]" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm uppercase tracking-widest font-bold opacity-60">
                  <span>Queue Depth</span>
                  <span>0</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "0%" }}
                    className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" 
                  />
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Infrastructure Status</p>
                <div className="flex items-center text-emerald-400 font-bold">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-ping" />
                  All Systems Operational
                </div>
              </div>
            </div>
            
            <Link to="/executions" className="mt-8 py-4 bg-slate-800 hover:bg-slate-700 transition-colors rounded-xl font-bold text-sm uppercase tracking-widest flex justify-center">
              View Audit Logs
            </Link>
          </div>
          {/* Abstract Background patterns */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-600/10 rounded-full blur-[100px]" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px]" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
