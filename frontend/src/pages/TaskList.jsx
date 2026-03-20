import { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardList, Play, ChevronRight, Activity, Clock, User, CheckCircle2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await axios.get('/api/tasks');
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <header>
        <div className="flex items-center space-x-2 text-indigo-600 font-bold mb-2 uppercase tracking-widest text-xs">
          <ClipboardList className="w-4 h-4" />
          <span>Action Queue</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Assigned Tasks</h1>
        <p className="text-lg text-slate-500">Critical items requiring your immediate review or action</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence>
          {tasks.map((task, idx) => (
            <motion.div
              key={task._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group card glass border-slate-200/60 p-6 hover:border-indigo-500/30 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              
              <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:rotate-6 transition-transform">
                    <Activity className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight italic mb-1 group-hover:text-indigo-600 transition-colors">
                      {task.current_step_id?.name || 'Undefined Action'}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <span className="flex items-center"><Play className="w-3.5 h-3.5 mr-1.5" /> {task.workflow_id?.name}</span>
                      <span className="flex items-center text-indigo-500/70"><User className="w-3.5 h-3.5 mr-1.5" /> Role: {task.current_step_id?.assignee_role}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Queue ID</p>
                    <p className="text-sm font-bold text-slate-600 uppercase tracking-tighter italic">#{task._id.slice(-6).toUpperCase()}</p>
                  </div>
                  <Link 
                    to={`/executions/${task._id}`}
                    className="h-12 px-6 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-200 transition-all active:scale-95"
                  >
                    Take Action
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {tasks.length === 0 && (
          <div className="card glass border-dashed border-2 p-24 text-center">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-6 border-4 border-dashed border-slate-100">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">All Objectives Secured</h3>
              <p className="text-slate-500 max-w-sm">No pending tasks found for your current operational role. You're completely up to date.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
