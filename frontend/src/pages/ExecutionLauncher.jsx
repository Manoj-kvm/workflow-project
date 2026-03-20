import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Play, ArrowLeft, ArrowRight, Settings, Database, Activity, User, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ExecutionLauncher = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workflow, setWorkflow] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    const fetchWF = async () => {
      try {
        const { data } = await axios.get(`/api/workflows/${id}`);
        setWorkflow(data);
        
        // Initialize form data based on schema
        let schema = data.input_schema;
        if (typeof schema === 'string') schema = JSON.parse(schema);
        
        const initial = {};
        if (schema && schema.fields) {
          schema.fields.forEach(f => {
            initial[f.name] = f.type === 'number' ? 0 : f.type === 'boolean' ? false : '';
          });
        }
        setFormData(initial);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWF();
  }, [id]);

  const handleLaunch = async () => {
    setLaunching(true);
    try {
      const { data } = await axios.post(`/api/workflows/${id}/execute`, { data: formData });
      navigate(`/executions/${data._id}`);
    } catch (err) {
      alert('Launch sequence failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLaunching(false);
    }
  };

  const handleInputChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin shadow-lg" />
    </div>
  );

  if (!workflow) return <div className="p-20 text-center font-black uppercase tracking-widest text-slate-400">Workflow Blueprint Missing</div>;

  let schemaFields = [];
  try {
     const schema = typeof workflow.input_schema === 'string' ? JSON.parse(workflow.input_schema) : workflow.input_schema;
     schemaFields = schema?.fields || [];
  } catch(e) {}

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-32">
       <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Link to="/workflows" className="text-xs font-black text-slate-400 hover:text-indigo-600 mb-2 flex items-center transition-all uppercase tracking-widest group">
               <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Exit to Library
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase underline decoration-indigo-200 decoration-8 underline-offset-8">Manual Trigger</h1>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg text-[10px] font-black uppercase tracking-widest italic">Live Execution</span>
            </div>
            <p className="text-lg text-slate-500 mt-4 font-medium lowercase">Initialize a runtime instance for the <span className="font-black italic uppercase text-slate-800 tracking-tight">{workflow.name}</span> process</p>
          </div>
       </header>

       <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
          {/* Main Input Form */}
          <div className="lg:col-span-3 card glass border-slate-200/60 p-10 bg-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
             
             <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tighter italic flex items-center">
                <Database className="w-6 h-6 mr-3 text-indigo-600" />
                Parameter Input Payload
             </h2>

             {schemaFields.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100/50 text-center">
                   <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                   <p className="text-sm font-bold text-slate-500 uppercase tracking-widest italic">Zero Schema Parameters Detected</p>
                   <p className="text-xs text-slate-400 mt-2">Proceeding with null data transmission.</p>
                </div>
             ) : (
                <div className="space-y-6">
                   {schemaFields.map((field, idx) => (
                      <div key={idx} className="space-y-2 group">
                         <div className="flex justify-between items-center px-1">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
                            {field.name} 
                            {field.required && <span className="text-rose-500 ml-1 italic">*mandatory</span>}
                           </label>
                           <span className="text-[10px] font-black text-slate-300 uppercase tracking-tight italic opacity-40">{field.type} interface</span>
                         </div>
                         
                         {field.type === 'enum' ? (
                            <select 
                              className="input h-14 bg-slate-50 border-slate-100 text-lg font-bold italic tracking-tight shadow-sm cursor-pointer outline-none focus:bg-white"
                              value={formData[field.name]}
                              onChange={(e) => handleInputChange(field.name, e.target.value)}
                            >
                               <option value="">Select option...</option>
                               {field.allowed_values?.split(',').map(val => (
                                 <option key={val.trim()} value={val.trim()}>{val.trim()}</option>
                               ))}
                            </select>
                         ) : field.type === 'boolean' ? (
                            <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl">
                               <span className="flex-1 text-white text-sm font-black uppercase tracking-widest italic opacity-60">Trigger Logic Flag</span>
                               <button 
                                 onClick={() => handleInputChange(field.name, !formData[field.name])}
                                 className={`w-14 h-8 rounded-full p-1 transition-all duration-500 ${formData[field.name] ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`}
                               >
                                 <div className={`w-6 h-6 bg-white rounded-full shadow-lg transition-transform duration-500 transform ${formData[field.name] ? 'translate-x-6' : 'translate-x-0'}`} />
                               </button>
                            </div>
                         ) : (
                            <input 
                              type={field.type === 'number' ? 'number' : 'text'}
                              className="input h-14 bg-slate-50 border-slate-100 text-xl font-black italic tracking-tight shadow-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
                              placeholder={`Input ${field.name} data...`}
                              value={formData[field.name]}
                              onChange={(e) => handleInputChange(field.name, field.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                            />
                         )}
                      </div>
                   ))}
                </div>
             )}

             <div className="mt-12 pt-8 border-t border-slate-100">
                <button 
                   onClick={handleLaunch}
                   disabled={launching}
                   className="w-full h-18 bg-indigo-600 text-white rounded-3xl font-black text-xl uppercase tracking-widest italic shadow-3xl shadow-indigo-300 flex items-center justify-center group active:scale-95 disabled:grayscale transition-all"
                >
                   {launching ? (
                      <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                   ) : (
                      <>
                        <Play className="w-8 h-8 mr-4 group-hover:scale-125 transition-transform" />
                        Execute Sequence
                      </>
                   )}
                </button>
                <p className="text-[10px] text-center text-slate-400 font-extrabold uppercase mt-6 tracking-widest italic">Authorized System Command Protocol Active</p>
             </div>
          </div>

          {/* Quick Info Sidebar */}
          <div className="lg:col-span-2 space-y-6">
             <div className="card bg-slate-900 text-white p-6 border-slate-800 shadow-2xl relative overflow-hidden">
                <h2 className="text-sm font-black mb-6 uppercase tracking-widest italic flex items-center">
                   <Info className="w-4 h-4 mr-2 text-indigo-400" /> Engine Parameters
                </h2>
                <div className="space-y-4">
                   <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Blueprint Vers.</span>
                      <span className="text-sm font-black italic">v{workflow.version}.0 Global</span>
                   </div>
                   <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Logic Depth</span>
                      <span className="text-sm font-black italic">4 Sub-Nodes</span>
                   </div>
                   <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active State</span>
                      <div className="flex items-center text-emerald-400 text-xs font-black italic">
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse" />
                         Operational
                      </div>
                   </div>
                </div>
                <div className="absolute bottom-0 right-0 p-4 opacity-5 pointer-events-none">
                   <Activity className="w-32 h-32 rotate-12" />
                </div>
             </div>

             <div className="card glass border-indigo-100 p-6 bg-indigo-50/30">
                <h3 className="text-sm font-black text-slate-900 mb-2 uppercase tracking-tighter italic">Operational Instructions</h3>
                <p className="text-xs text-slate-500 leading-relaxed italic lowercase">Fill all mandatory fields as marked with an asterisk (*). The data provided here will be dynamically evaluated by the rule engine to determine the logical path of this process instance.</p>
             </div>
          </div>
       </div>
    </div>
  );
};

export default ExecutionLauncher;
