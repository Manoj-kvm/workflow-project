import { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, Search, Filter, ChevronRight, Activity, Clock, CheckCircle2, XCircle, MoreVertical, FileText, Database, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const ExecutionList = () => {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchExecutions();
  }, []);

  const fetchExecutions = async () => {
    try {
      const { data } = await axios.get('/api/executions');
      setExecutions(data);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredExecutions = executions.filter(e => {
    const matchesSearch = e.workflow_id?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          e._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString([], { year: '2026', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-');
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin shadow-lg" />
    </div>
  );

  return (
    <div className="space-y-10 pb-20 px-2 lg:px-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 font-bold mb-3 uppercase tracking-widest text-[10px]">
            <FileText className="w-4 h-4" />
            <span>Process Intelligence Register</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase underline decoration-indigo-200 decoration-8 underline-offset-8">Audit Logs</h1>
          <p className="text-lg text-slate-500 mt-4 font-medium lowercase">Historical record of all orchestrated process instances and data state changes</p>
        </div>
      </header>

      <div className="card glass overflow-visible border-slate-200/60 p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Layers className="w-40 h-40 rotate-12" />
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-12 relative z-10">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              placeholder="Filter by Workflow Identifier, Execution ID..."
              className="input pl-12 h-14 bg-slate-50 border-slate-100 text-lg shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
             <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-6 h-14 bg-white border border-slate-200 rounded-2xl font-black text-slate-600 uppercase tracking-widest text-[10px] shadow-sm hover:border-indigo-300 transition-all outline-none"
            >
              <option value="all">Status: ALL</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
            <button className="px-8 h-14 flex items-center justify-center bg-white border border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-all uppercase tracking-widest text-[10px] shadow-sm active:scale-95 group">
              <Filter className="w-4 h-4 mr-3 group-hover:scale-125 transition-transform" />
              Advanced Parameters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-slate-50 shadow-sm relative z-10">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900 text-white uppercase tracking-widest font-black text-[10px]">
                <th className="px-8 py-5">Execution ID</th>
                <th className="px-8 py-5">Workflow Name</th>
                <th className="px-8 py-5 text-center">Version</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Started By</th>
                <th className="px-8 py-5">Start Time</th>
                <th className="px-8 py-5">End Time</th>
                <th className="px-8 py-5 text-right pr-10">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              <AnimatePresence>
                {filteredExecutions.map((exe, idx) => (
                  <motion.tr 
                    key={exe._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    <td className="px-8 py-6">
                       <p className="text-xs font-mono font-bold text-slate-400 group-hover:text-indigo-600 transition-colors uppercase italic">#{exe._id.slice(-8).toUpperCase()}</p>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                          exe.status === 'completed' ? 'bg-emerald-500 text-white' : 
                          exe.status === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-rose-600 text-white'
                        }`}>
                          <Play className="w-5 h-5 fill-current" />
                        </div>
                        <p className="font-black text-slate-900 group-hover:text-indigo-700 transition-colors uppercase tracking-tight italic">{exe.workflow_id?.name || 'Undefined Map'}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-black italic">v{exe.workflow_version}.0</span>
                    </td>
                    <td className="px-8 py-6">
                       <div className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex w-fit items-center shadow-sm border ${
                        exe.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        exe.status === 'in_progress' ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse' :
                        'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                         <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                            exe.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                            exe.status === 'in_progress' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' :
                            'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                          }`} />
                        {exe.status}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-xs font-bold text-slate-500 lowercase italic">@{exe.triggered_by?.slice(-12).toLowerCase() || 'daemon'}</p>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-xs font-bold font-mono text-slate-400">{formatDate(exe.started_at)}</p>
                    </td>
                    <td className="px-8 py-6">
                       <p className="text-xs font-bold font-mono text-slate-400">{formatDate(exe.ended_at)}</p>
                    </td>
                    <td className="px-8 py-6 text-right pr-8">
                       <Link 
                         to={`/executions/${exe._id}`} 
                         className="p-3 bg-white text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-100 rounded-2xl transition-all shadow-sm hover:shadow-xl inline-flex items-center gap-2 group/btn"
                       >
                         <span className="text-[10px] font-black uppercase tracking-widest hidden group-hover:block transition-all">View Logs</span>
                         <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                       </Link>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredExecutions.length === 0 && (
            <div className="py-32 text-center">
               <Database className="w-16 h-16 text-slate-100 mx-auto mb-6" />
               <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">Zero Audit Matches</h3>
               <p className="text-slate-500 max-w-sm mx-auto lowercase italic opacity-60">No process instances were found matching your current intelligence query parameters.</p>
            </div>
          )}
        </div>

        {/* Audit Pagination Placeholder */}
        <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-8 relative z-10 px-2 font-mono">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic animate-pulse">Intelligence Streaming Status: Connected @ Port 5000</p>
           <div className="flex gap-3">
              <button className="h-10 px-6 border border-slate-200 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-indigo-400 transition-all">Load More Results</button>
              <button className="h-10 px-6 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl active:scale-95 shadow-indigo-500/10">Stream All Logs</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutionList;
