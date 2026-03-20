import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Filter, Edit2, Play, Trash2, MoreVertical, Copy, Settings, ChevronRight, ClipboardList, CheckCircle2, Layout, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const WorkflowList = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const { data } = await axios.get('/api/workflows');
      setWorkflows(data);
    } catch (err) {
      console.error('Error fetching workflows:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this workflow instance and all associated logical steps?')) {
      try {
        await axios.delete(`/api/workflows/${id}`);
        setWorkflows(workflows.filter(w => w._id !== id));
      } catch (err) {
        alert('Failed to decommission workflow');
      }
    }
  };

  const filteredWorkflows = workflows.filter(w => {
    const matchesSearch = w.name.toLowerCase().includes(searchTerm.toLowerCase()) || w._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? w.is_active : !w.is_active);
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin shadow-lg" />
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-primary-600 font-bold mb-2 uppercase tracking-widest text-[10px]">
            <Layout className="w-4 h-4" />
            <span>Operational Blueprints</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Workflow Library</h1>
          <p className="text-lg text-slate-500 font-medium lowercase">Repository of all sequenced business logic and automation maps</p>
        </div>
        <Link to="/workflows/new" className="btn-primary shadow-2xl shadow-primary-200/50 flex items-center px-8 font-black py-4 text-lg group">
          <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform" />
          Initialize New Flow
        </Link>
      </header>

      <div className="card glass overflow-visible border-slate-200/60 p-8">
        <div className="flex flex-col md:flex-row gap-6 mb-10">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by Blueprint Name or Instance ID..."
              className="input pl-12 h-14 bg-slate-50 border-slate-100 text-lg shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-6 h-14 bg-white border border-slate-200 rounded-2xl font-black text-slate-600 uppercase tracking-widest text-[10px] shadow-sm hover:border-primary-300 transition-all outline-none"
            >
              <option value="all">Status: ALL</option>
              <option value="active">Active Only</option>
              <option value="inactive">Deactivated</option>
            </select>
            <button className="px-6 h-14 flex items-center justify-center bg-white border border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-all uppercase tracking-widest text-[10px] shadow-sm active:scale-95">
              <Filter className="w-4 h-4 mr-3" />
              Advanced Filters
            </button>
          </div>
        </div>

        {/* Table View as requested */}
        <div className="overflow-x-auto rounded-3xl border border-slate-50 shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest">ID Reference</th>
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest">Blueprint Name</th>
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest text-center">Logic Steps</th>
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest text-center">Revision</th>
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest">Operational Status</th>
                <th className="px-8 py-5 font-black text-slate-500 text-[10px] uppercase tracking-widest text-right pr-6">Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence>
                {filteredWorkflows.map((workflow, index) => (
                  <motion.tr 
                    key={workflow._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group hover:bg-slate-50/80 transition-all cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      <p className="text-xs font-mono text-slate-400 font-bold group-hover:text-primary-600 transition-colors">#{workflow._id.slice(-8).toUpperCase()}</p>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
                          <ClipboardList className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-slate-900 group-hover:text-primary-700 transition-colors uppercase tracking-tight italic">{workflow.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Created by {workflow.created_by?.name || 'Admin'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black shadow-inner">
                        {workflow.steps?.length || 0} Nodes
                      </span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-sm font-bold text-slate-400 italic">v{workflow.version}.0</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full w-fit border text-[9px] font-black uppercase tracking-widest shadow-sm ${
                        workflow.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          workflow.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-rose-500'
                        }`} />
                        {workflow.is_active ? 'Online' : 'Offline'}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right space-x-2">
                       <button 
                         onClick={() => navigate(`/workflows/${workflow._id}/execute`)}
                         className="p-2.5 bg-white border border-slate-100 text-emerald-600 rounded-xl shadow-sm hover:bg-emerald-600 hover:text-white transition-all active:scale-95"
                         title="Start Flow"
                       >
                         <Play className="w-4 h-4 fill-current" />
                       </button>
                       <Link 
                         to={`/workflows/${workflow._id}`}
                         className="p-2.5 bg-white border border-slate-100 text-primary-600 rounded-xl shadow-sm hover:bg-primary-600 hover:text-white transition-all inline-block active:scale-95"
                         title="Edit Map"
                       >
                         <Edit2 className="w-4 h-4" />
                       </Link>
                       <button 
                         onClick={() => handleDelete(workflow._id)}
                         className="p-2.5 bg-white border border-slate-100 text-rose-500 rounded-xl shadow-sm hover:bg-rose-601 hover:bg-rose-600 hover:text-white transition-all active:scale-95"
                         title="Sanitize"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredWorkflows.length === 0 && (
            <div className="py-32 text-center">
               <Database className="w-20 h-20 text-slate-100 mx-auto mb-6" />
               <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">Zero Blueprints Located</h3>
               <p className="text-slate-500 max-w-sm mx-auto">The operational library is currently empty or your query yielded zero matches.</p>
            </div>
          )}
        </div>
        
        {/* Pagination Placeholder */}
        <div className="mt-8 flex items-center justify-between">
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Showing {filteredWorkflows.length} of {workflows.length} entries</p>
           <div className="flex gap-2">
              <button className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-black text-slate-400 cursor-not-allowed uppercase tracking-widest">Prev</button>
              <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-black uppercase tracking-widest shadow-lg">1</button>
              <button className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-black text-slate-400 cursor-not-allowed uppercase tracking-widest">Next</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowList;
