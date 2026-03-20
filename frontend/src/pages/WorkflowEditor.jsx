import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Save, Plus, Trash2, ArrowRight, Settings, Code, FileJson, ChevronDown, ChevronUp, AlertCircle, GripVertical, CheckCircle, Database, Layout, Shield, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WorkflowEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workflow, setWorkflow] = useState({ 
    name: '', 
    description: '', 
    is_active: true, 
    input_schema: { fields: [] } 
  });
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('steps'); // 'steps' | 'schema'

  useEffect(() => {
    if (id) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [wfRes, stepsRes] = await Promise.all([
        axios.get(`/api/workflows/${id}`),
        axios.get(`/api/workflows/${id}/steps`)
      ]);
      
      const wfData = wfRes.data;
      // Ensure input_schema follows our new structured format
      if (typeof wfData.input_schema === 'string') {
         try { wfData.input_schema = JSON.parse(wfData.input_schema); } catch(e) { wfData.input_schema = { fields: [] }; }
      }
      if (!wfData.input_schema.fields) wfData.input_schema = { fields: [] };
      
      setWorkflow(wfData);
      setSteps(stepsRes.data);
    } catch (err) {
      console.error('Error fetching workflow data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkflow = async () => {
    setSaving(true);
    try {
      let wfId = id;
      if (id) {
        await axios.put(`/api/workflows/${id}`, workflow);
      } else {
        const { data } = await axios.post('/api/workflows', workflow);
        wfId = data._id;
        navigate(`/workflows/${wfId}`, { replace: true });
      }
      alert('Operational Blueprint Committed Successfully');
    } catch (err) {
      alert('Error saving workflow: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleAddStep = async () => {
    if (!id) {
      alert('Please commit the core blueprint first (Commit Changes).');
      return;
    }
    const newStep = {
      name: 'New Node',
      step_type: 'task',
      order: steps.length + 1,
      assignee_role: 'Employee',
      metadata: {}
    };
    try {
      const { data } = await axios.post(`/api/workflows/${id}/steps`, newStep);
      setSteps([...steps, data]);
    } catch (err) {
      alert('Failed to initialize new node');
    }
  };

  const handleDeleteStep = async (stepId) => {
    if (window.confirm('Scrub this node and all its branching rules?')) {
      try {
        await axios.delete(`/api/steps/${stepId}`);
        setSteps(steps.filter(s => s._id !== stepId));
      } catch (err) {
        alert('Failed to remove node');
      }
    }
  };

  const handleAddField = () => {
    const newFields = [...workflow.input_schema.fields, { name: '', type: 'string', required: true, allowed_values: '' }];
    setWorkflow({ ...workflow, input_schema: { fields: newFields } });
  };

  const handleUpdateField = (index, updates) => {
    const newFields = [...workflow.input_schema.fields];
    newFields[index] = { ...newFields[index], ...updates };
    setWorkflow({ ...workflow, input_schema: { fields: newFields } });
  };

  const handleDeleteField = (index) => {
    const newFields = workflow.input_schema.fields.filter((_, i) => i !== index);
    setWorkflow({ ...workflow, input_schema: { fields: newFields } });
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin shadow-lg" />
    </div>
  );

  return (
    <div className="space-y-8 pb-32">
       <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <button onClick={() => navigate('/workflows')} className="text-xs font-black text-slate-400 hover:text-primary-600 mb-2 flex items-center transition-all uppercase tracking-widest group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> 
            Exit to Blueprint Library
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">
              {id ? 'Logic Architect' : 'System Blueprinting'}
            </h1>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg text-[10px] font-black uppercase tracking-widest italic">v{workflow.version || 1}.0 Prototype</span>
          </div>
          <p className="text-slate-500 font-medium lowercase">Designing dynamic process flows with advanced conditional routing</p>
        </div>
        <button 
          onClick={handleSaveWorkflow} 
          disabled={saving}
          className="btn-primary shadow-2xl shadow-primary-200/50 flex items-center px-10 font-black py-5 text-xl group active:scale-95"
        >
          <Save className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
          {saving ? 'Synchronizing...' : 'Commit Blueprint'}
        </button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Sidebar Configuration */}
        <div className="xl:col-span-1 space-y-6">
           <div className="card glass border-slate-200/40 p-6 sticky top-8">
              <h2 className="text-sm font-black text-slate-900 mb-6 flex items-center uppercase tracking-widest italic border-b border-slate-100 pb-4">
                <Settings className="w-4 h-4 mr-2 text-primary-600" />
                Root Parameters
              </h2>
              
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Process Identifier</label>
                  <input 
                    type="text" 
                    className="input font-bold bg-slate-50 border-slate-100 italic tracking-tight" 
                    placeholder="Enter process name..."
                    value={workflow.name}
                    onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Functional Description</label>
                  <textarea 
                    className="input min-h-24 bg-slate-50 border-slate-100 italic" 
                    placeholder="Document process intent..."
                    value={workflow.description}
                    onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-900 rounded-3xl border border-slate-800 shadow-xl">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Runtime Mode</span>
                  <button 
                    onClick={() => setWorkflow({ ...workflow, is_active: !workflow.is_active })}
                    className={`w-12 h-6 rounded-full p-1 transition-all duration-500 flex items-center ${workflow.is_active ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-500 transform ${workflow.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="flex bg-slate-900/5 p-1 rounded-2xl border border-slate-200/50 mt-6 relative z-10">
                  <button 
                    type="button"
                    onClick={() => setActiveTab('steps')}
                    className={`flex-1 flex justify-center py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'steps' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Logic Map
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveTab('schema')}
                    className={`flex-1 flex justify-center py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'schema' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Data Schema
                  </button>
                </div>
              </div>
           </div>
        </div>

        {/* Main Workspace */}
        <div className="xl:col-span-3">
           <AnimatePresence mode="wait">
             {activeTab === 'steps' ? (
               <motion.div 
                 key="steps"
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -20 }}
                 className="space-y-6"
               >
                 <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic flex items-center">
                     <Layout className="w-6 h-6 mr-3 text-primary-600" />
                     Process Logic Sequence
                   </h2>
                   <button 
                     onClick={handleAddStep}
                     className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-600 transition-all shadow-xl active:scale-95 flex items-center"
                   >
                     <Plus className="w-4 h-4 mr-2" /> Initialize Node
                   </button>
                 </div>

                 <div className="space-y-4">
                   {steps.map((step, idx) => (
                     <StepBlock key={step._id} step={step} index={idx} allSteps={steps} onDelete={handleDeleteStep} />
                   ))}
                   
                   {steps.length === 0 && (
                     <div className="card border-dashed border-2 py-32 flex flex-col items-center justify-center text-slate-300">
                        <GripVertical className="w-12 h-12 mb-4 opacity-20" />
                        <p className="font-black uppercase tracking-widest text-sm italic">Linear Sequence Empty</p>
                        <p className="text-xs lowercase">Add your first logical node to begin mapping the engine behavior.</p>
                     </div>
                   )}
                 </div>
               </motion.div>
             ) : (
               <motion.div 
                 key="schema"
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -20 }}
                 className="space-y-8"
               >
                 <header className="flex items-center justify-between">
                   <div>
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic flex items-center">
                      <Database className="w-6 h-6 mr-3 text-indigo-600" />
                      Logical Input Schema
                    </h2>
                    <p className="text-sm text-slate-500 lowercase font-medium">Define variables used for conditional routing decisions</p>
                   </div>
                   <button 
                    onClick={handleAddField}
                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95"
                   >
                     <Plus className="w-4 h-4 mr-2 inline" /> Add Field Reference
                   </button>
                 </header>

                 <div className="card glass border-slate-200/60 p-0 overflow-hidden shadow-2xl">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-900 text-white uppercase tracking-widest font-black text-[10px]">
                           <th className="px-6 py-4">Field Parameter</th>
                           <th className="px-6 py-4 text-center">Data Protocol</th>
                           <th className="px-6 py-4 text-center">Strictness</th>
                           <th className="px-6 py-4">Allowed Constraints (Comma Sep)</th>
                           <th className="px-6 py-4 text-right pr-10">Ops</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {workflow.input_schema.fields.map((field, fidx) => (
                          <tr key={fidx} className="group hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <input 
                                type="text" 
                                className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20"
                                placeholder="Parameter ID (e.g., amount)"
                                value={field.name}
                                onChange={(e) => handleUpdateField(fidx, { name: e.target.value })}
                              />
                            </td>
                            <td className="px-6 py-4 text-center">
                              <select 
                                className="bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-widest text-indigo-600 shadow-sm"
                                value={field.type}
                                onChange={(e) => handleUpdateField(fidx, { type: e.target.value })}
                              >
                                <option value="string">STRING</option>
                                <option value="number">NUMBER</option>
                                <option value="boolean">BOOLEAN</option>
                                <option value="enum">LIST (ENUM)</option>
                              </select>
                            </td>
                            <td className="px-6 py-4 text-center">
                               <button 
                                 onClick={() => handleUpdateField(fidx, { required: !field.required })}
                                 className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${field.required ? 'bg-rose-50 text-rose-600 border-rose-100 shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-100 opacity-60'}`}
                               >
                                 {field.required ? 'MANDATORY' : 'OPTIONAL'}
                               </button>
                            </td>
                            <td className="px-6 py-4">
                               <input 
                                type="text" 
                                className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-[10px] font-bold text-slate-500 outline-none placeholder:opacity-40"
                                placeholder="High, Medium, Low..."
                                value={field.allowed_values || ''}
                                onChange={(e) => handleUpdateField(fidx, { allowed_values: e.target.value })}
                              />
                            </td>
                            <td className="px-6 py-4 text-right pr-10">
                              <button onClick={() => handleDeleteField(fidx)} className="p-2 text-rose-400 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {workflow.input_schema.fields.length === 0 && (
                      <div className="py-24 text-center bg-slate-50/30">
                         <div className="w-16 h-16 rounded-3xl bg-white border border-slate-100 shadow-sm flex items-center justify-center mx-auto mb-4">
                            <Code className="w-8 h-8 text-slate-200" />
                         </div>
                         <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter italic">Input Schema Null</h3>
                         <p className="text-xs text-slate-400 lowercase">Initialize data parameters to enable dynamic rule evaluation.</p>
                      </div>
                    )}
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const StepBlock = ({ step, index, allSteps, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [rules, setRules] = useState([]);
  const [loadingRules, setLoadingRules] = useState(false);

  useEffect(() => {
    if (expanded) fetchRules();
  }, [expanded]);

  const fetchRules = async () => {
    setLoadingRules(true);
    try {
      const { data } = await axios.get(`/api/steps/${step._id}/rules`);
      setRules(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRules(false);
    }
  };

  const handleAddRule = async () => {
    try {
      const payload = {
        condition: "data.amount > 0",
        priority: rules.length + 1,
        next_step_id: null
      };
      const { data } = await axios.post(`/api/steps/${step._id}/rules`, payload);
      setRules([...rules, data]);
    } catch (err) {
      alert('Rule creation failed');
    }
  };

  const handleUpdateRule = async (ruleId, updates) => {
    try {
      const { data } = await axios.put(`/api/rules/${ruleId}`, updates);
      setRules(rules.map(r => r._id === ruleId ? data : r));
    } catch (err) {
      alert('Update failed');
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      await axios.delete(`/api/rules/${ruleId}`);
      setRules(rules.filter(r => r._id !== ruleId));
    } catch (err) {
      alert('Removal failed');
    }
  };

  return (
    <div className={`card bg-white border border-slate-100 transition-all duration-500 overflow-hidden ${expanded ? 'shadow-2xl ring-2 ring-primary-500/10' : 'hover:border-primary-200'}`}>
       <div className="flex items-center justify-between p-2">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black italic shadow-lg">
              {index + 1}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter italic">{step.name}</h3>
                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                  step.step_type === 'approval' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                  step.step_type === 'notification' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  {step.step_type}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic group-hover:text-primary-600 transition-colors">Node Assignee: {step.assignee_role}</p>
            </div>
         </div>
         <div className="flex gap-2">
            <button onClick={() => setExpanded(!expanded)} className="p-3 hover:bg-slate-50 text-slate-400 rounded-xl transition-all active:scale-90">
              {expanded ? <ChevronUp className="w-5 h-5 text-primary-600" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            <button onClick={() => onDelete(step._id)} className="p-3 hover:bg-rose-50 text-rose-400 rounded-xl transition-all active:scale-90">
              <Trash2 className="w-5 h-5" />
            </button>
         </div>
       </div>

       <AnimatePresence>
         {expanded && (
           <motion.div 
             initial={{ height: 0, opacity: 0 }}
             animate={{ height: 'auto', opacity: 1 }}
             exit={{ height: 0, opacity: 0 }}
             className="border-t border-slate-50 bg-slate-50/30 p-8"
           >
             <div className="flex items-center justify-between mb-8">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest italic flex items-center uppercase">
                  <Shield className="w-4 h-4 mr-2 text-primary-500" /> Branching Logic Interface
                </h4>
                <button onClick={handleAddRule} className="px-4 py-2 bg-white border border-slate-200 text-primary-600 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-primary-600 hover:text-white transition-all shadow-sm active:scale-95">
                  <Plus className="w-3.5 h-3.5 mr-2 inline" /> Map New Rule
                </button>
             </div>

              {/* Rules Table as requested */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                <table className="w-full text-left">
                  <thead className="bg-slate-100/50 border-b border-slate-200">
                    <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                       <th className="px-6 py-4 text-center w-20">Priority</th>
                       <th className="px-6 py-4">Trigger Condition (JS Syntax)</th>
                       <th className="px-6 py-4">Target Redirection</th>
                       <th className="px-6 py-4 text-right pr-8">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingRules ? (
                      <tr><td colSpan="4" className="py-8 text-center"><div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
                    ) : (
                      rules.map((rule, idx) => (
                        <tr key={rule._id} className="group hover:bg-slate-50/50 transition-colors">
                           <td className="px-6 py-4 text-center">
                              <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white text-[10px] font-black mx-auto shadow-md">
                                {rule.priority}
                              </span>
                           </td>
                           <td className="px-6 py-4">
                              <input 
                                type="text"
                                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl text-xs font-mono text-primary-700 outline-none focus:ring-2 focus:ring-primary-500/20"
                                value={rule.condition}
                                onChange={(e) => handleUpdateRule(rule._id, { condition: e.target.value })}
                              />
                           </td>
                           <td className="px-6 py-4">
                               <div className="flex items-center gap-3">
                                 <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                                 <select 
                                  className="w-full bg-slate-50 border border-slate-100 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 shadow-sm outline-none focus:bg-white"
                                  value={rule.next_step_id || ''}
                                  onChange={(e) => handleUpdateRule(rule._id, { next_step_id: e.target.value || null })}
                                 >
                                    <option value="">Sequence Terminated</option>
                                    {allSteps.filter(s => s._id !== step._id).map(s => (
                                      <option key={s._id} value={s._id}>{s.name}</option>
                                    ))}
                                 </select>
                               </div>
                           </td>
                           <td className="px-6 py-4 text-right pr-8">
                             <button onClick={() => handleDeleteRule(rule._id)} className="p-2 text-rose-400 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                           </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {rules.length === 0 && !loadingRules && (
                   <div className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px] italic">No routing rules discovered – process terminates here.</div>
                )}
              </div>
           </motion.div>
         )}
       </AnimatePresence>
    </div>
  );
};

export default WorkflowEditor;
