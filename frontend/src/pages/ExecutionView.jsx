import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Activity, Clock, CheckCircle2, XCircle, ChevronRight, Play, MessageCircle, MoreVertical, Settings, User, AlertCircle, Info, Database, Layers, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ExecutionView = () => {
  const { id } = useParams();
  const [execution, setExecution] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000); // Dynamic polling
    return () => clearInterval(interval);
  }, [id]);

  const fetchData = async () => {
    try {
      const { data } = await axios.get(`/api/executions/${id}`);
      setExecution(data.execution);
      setLogs(data.logs);
    } catch (err) {
      console.error('Data acquisition error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await axios.post(`/api/executions/${id}/approve`, { action: 'approve' });
      fetchData();
    } catch (err) {
      alert('Node processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const calculateDuration = (start, end) => {
    if (!start || !end) return '00:00:00';
    const diff = new Date(end) - new Date(start);
    const sec = Math.floor((diff / 1000) % 60);
    const min = Math.floor((diff / 1000 / 60) % 60);
    const hr = Math.floor((diff / 1000 / 60 / 60) % 24);
    return [hr, min, sec].map(v => v.toString().padStart(2, '0')).join(':');
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin shadow-lg" />
    </div>
  );

  if (!execution) return <div className="p-20 text-center font-black uppercase tracking-widest text-slate-400">Process Instance Destroyed or Not Found</div>;

  return (
    <div className="space-y-12 pb-32">
       <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex-1">
           <button onClick={() => window.history.back()} className="text-[10px] font-black text-slate-400 hover:text-primary-600 mb-4 flex items-center transition-all uppercase tracking-widest group">
               <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Exit Operational View
            </button>
          <div className="flex items-center space-x-2 text-indigo-500 font-black mb-3 uppercase tracking-widest text-[10px]">
            <Activity className="w-4 h-4" />
            <span>Process Intelligence Stream</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase underline decoration-indigo-200 decoration-8 underline-offset-8">
              Instance: #{execution._id.slice(-8).toUpperCase()}
            </h1>
            <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center shadow-xl border ${
              execution.status === 'completed' ? 'bg-emerald-500 text-white border-emerald-400' :
              execution.status === 'in_progress' ? 'bg-amber-500 text-white border-amber-400 shadow-amber-200' :
              execution.status === 'failed' ? 'bg-rose-600 text-white border-rose-500' :
              'bg-slate-500 text-white border-slate-400'
            }`}>
              <div className={`w-2 h-2 rounded-full bg-white mr-3 ${execution.status === 'in_progress' ? 'animate-ping' : ''}`} />
              {execution.status}
            </div>
          </div>
          <p className="text-lg text-slate-500 mt-6 font-medium lowercase">Executing: <span className="font-black italic uppercase text-slate-800 tracking-tight">{execution.workflow_id?.name || 'Logical Map'}</span> (v{execution.workflow_version}.0)</p>
        </div>
        
        <div className="flex items-center space-x-4">
           {execution.status === 'in_progress' && (
             <button
              onClick={handleApprove}
              disabled={processing}
              className="btn-primary shadow-3xl shadow-emerald-200 bg-emerald-600 hover:bg-emerald-700 font-extrabold px-10 py-5 flex items-center gap-3 text-lg group active:scale-95"
             >
               {processing ? <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin" /> : <Play className="w-6 h-6 fill-current group-hover:scale-125 transition-transform" />}
               Force Advance
             </button>
           )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Progress Timeline & Execution Logs */}
        <div className="lg:col-span-2 space-y-10">
          <div className="card glass border-slate-200/40 p-10 bg-white relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 p-8 opacity-5">
                <Layers className="w-48 h-48 rotate-12" />
             </div>

             <h2 className="text-xl font-black mb-12 uppercase tracking-tighter italic flex items-center">
                <Clock className="w-6 h-6 mr-3 text-primary-600" />
                Step-by-Step Intelligence Logs
             </h2>
            
            <div className="space-y-0">
              <AnimatePresence>
                {logs.map((log, idx) => (
                  <motion.div 
                    key={log._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative pl-14 pb-14 last:pb-0 group"
                  >
                    {/* Vertical Connector Path */}
                    {idx < logs.length - 1 && (
                      <div className="absolute left-7 top-14 bottom-0 w-1 bg-gradient-to-b from-primary-500/40 to-slate-100 group-last:hidden" />
                    )}
                    
                    {/* Circle Node Indicator */}
                    <div className={`absolute left-0 top-0 w-14 h-14 rounded-3xl flex items-center justify-center shadow-xl border-4 border-white z-10 transition-transform group-hover:scale-110 cursor-pointer ${
                      log.status === 'completed' ? 'bg-emerald-500 text-white shadow-emerald-200' : 
                      log.status === 'failed' ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-primary-600 text-white shadow-primary-200'
                    }`}>
                      {log.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </div>

                    <div className="card glass border-slate-100 bg-white shadow-sm hover:shadow-2xl hover:border-primary-100 transition-all p-8 relative overflow-hidden group">
                      <div className="absolute right-0 top-0 -mt-6 -mr-6 w-24 h-24 bg-slate-50/50 rounded-full group-hover:scale-150 transition-transform duration-700" />
                      
                      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4 relative z-10">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary-500 mb-1">{log.step_type} operation</p>
                          <h3 className="text-2xl font-black text-slate-800 tracking-tight italic uppercase">{log.step_name}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-mono font-bold text-slate-400 mb-1">
                            {new Date(log.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </p>
                          <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-block ${
                            log.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {log.status === 'completed' ? 'Secured' : 'Processing'}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 relative z-10">
                        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-inner flex flex-col gap-4">
                           <div className="flex justify-between items-center opacity-80 border-b border-slate-800 pb-3">
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Evaluated Condition Trace</span>
                              <span className="text-[9px] font-black text-indigo-400 italic">v{execution.workflow_version}.0 Engine</span>
                           </div>
                           
                           {log.evaluated_rules.map((rule, ridx) => (
                             <div key={ridx} className="flex justify-between items-center group/rule bg-slate-800/20 p-2 rounded-xl border border-slate-800/30">
                               <span className="text-xs font-mono text-slate-300 truncate max-w-[280px] group-hover/rule:text-white transition-colors">[{ridx + 1}] {rule.rule}</span>
                               <div className={`h-6 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center border transition-all ${
                                 rule.result ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                               }`}>
                                 {rule.result ? 'MATCH (TRUE)' : 'FALSE'}
                               </div>
                             </div>
                           ))}

                           {log.evaluated_rules.length === 0 && (
                             <p className="text-[10px] text-slate-500 italic opacity-60">No automated rules assigned – manual advancement protocol required.</p>
                           )}

                           <div className="pt-4 mt-2 border-t border-slate-800/60 grid grid-cols-2 gap-4">
                             <div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">Strategic Decision</p>
                                <p className="text-sm font-black text-primary-500 italic uppercase underline decoration-indigo-800 decoration-2">
                                  {log.selected_next_step ? 'Redirect to Node' : 'Sequence Terminated'}
                                </p>
                             </div>
                             <div className="text-right border-l border-slate-800 pl-4">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">Performance Metric</p>
                                <p className="text-sm font-black text-slate-300 italic">
                                  Duration: {calculateDuration(log.started_at, log.ended_at)}s
                                </p>
                             </div>
                           </div>
                        </div>

                        <div className="flex items-center gap-6 px-4">
                           <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-slate-300" />
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Approver: <span className="text-slate-700 italic lowercase">{execution.triggered_by?.slice(-12).toLowerCase() || 'system_daemon'}</span></span>
                           </div>
                           <div className="flex items-center gap-2">
                              <Info className="w-3.5 h-3.5 text-slate-300" />
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Operational Status: High Integrity</span>
                           </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {logs.length === 0 && (
                <div className="py-24 text-center">
                   <AlertCircle className="w-16 h-16 text-slate-100 mx-auto mb-6" />
                   <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter italic">Process Dormant</h3>
                   <p className="text-xs text-slate-400 lowercase italic">Engine has not yet engaged logical nodes for this instance.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="space-y-10 sticky top-8">
           <div className="card bg-slate-900 text-white overflow-hidden relative border-slate-800 shadow-2xl">
              <h2 className="text-xl font-black mb-8 flex items-center italic uppercase tracking-tighter">
                <Database className="w-6 h-6 mr-3 text-indigo-500" />
                Input Payload Snapshot
              </h2>
              <div className="p-6 rounded-3xl bg-slate-800/80 font-mono text-xs text-indigo-300 border border-slate-700 shadow-inner backdrop-blur-md overflow-x-auto min-h-[300px] flex flex-col max-h-[500px]">
                <pre className="flex-1 whitespace-pre-wrap leading-relaxed opacity-80">
                  {JSON.stringify(execution.data, null, 2)}
                </pre>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Play className="w-32 h-32 rotate-45" />
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center px-2">
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Health</span>
                 <div className="flex items-center text-emerald-500 text-[10px] font-black uppercase italic">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-ping" />
                   Streaming Active
                 </div>
              </div>
           </div>

           <div className="card glass border-indigo-100 p-8 space-y-8 bg-white shadow-xl shadow-indigo-500/5 transition-all hover:bg-white/100">
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter italic underline decoration-indigo-200 decoration-4 underline-offset-4">Instance Metadata</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Triggered ID</span>
                  <div className="font-mono text-xs font-black text-slate-900 border border-indigo-50 px-3 py-1.5 rounded-xl bg-indigo-50 shadow-sm transition-all hover:shadow-indigo-200 cursor-copy">
                    #{execution.triggered_by?.slice(-8).toUpperCase() || 'ROOT'}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Lifecycle</span>
                  <div className="font-black text-indigo-600 italic text-sm">{calculateDuration(execution.started_at, execution.ended_at || Date.now())}</div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Type</span>
                  <div className="px-3 py-1 rounded bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest border border-slate-800 shadow-lg">Strict Schema</div>
                </div>
              </div>
              <button className="w-full py-5 border-2 border-dashed border-slate-200 rounded-3xl font-black text-slate-400 text-xs uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-600 transition-all flex items-center justify-center gap-3 mt-6 group bg-slate-50/50">
                <MessageCircle className="w-5 h-5 group-hover:scale-125 transition-transform" /> Add Manual Trace
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutionView;
