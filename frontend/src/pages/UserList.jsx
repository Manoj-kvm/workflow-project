import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, Filter, Shield, User, Mail, ChevronRight, Activity, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get('/api/auth/users');
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Manager': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Reviewer': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 font-bold mb-2 uppercase tracking-widest text-xs">
            <Users className="w-4 h-4" />
            <span>Personnel Management</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase underline decoration-indigo-200 decoration-8 underline-offset-8">Directory</h1>
          <p className="text-lg text-slate-500 mt-2">Manage user identities, system roles, and access credentials</p>
        </div>
      </header>

      <div className="card glass overflow-visible border-slate-200/60 p-8">
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by name, email or role..."
              className="input pl-12 h-14 bg-slate-50 border-slate-100 text-lg shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 h-14 bg-white border border-slate-200 rounded-2xl font-black text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-all uppercase tracking-widest text-xs shadow-sm">
            <Filter className="w-5 h-5 mr-3" />
            System Filter
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredUsers.map((u, idx) => (
              <motion.div
                key={u._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group card bg-white border border-slate-100 p-6 flex items-start gap-4 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 relative overflow-hidden"
              >
                <div className="absolute right-0 bottom-0 -mb-8 -mr-8 w-24 h-24 bg-indigo-50/20 rounded-full group-hover:scale-150 transition-transform duration-700" />
                
                <div className="w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center text-white relative z-10 shadow-lg group-hover:bg-indigo-600 transition-colors">
                  <User className="w-8 h-8" />
                </div>

                <div className="flex-1 relative z-10 overflow-hidden">
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors truncate uppercase tracking-tighter italic">
                    {u.name}
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mb-4 truncate italic">{u.email}</p>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${getRoleColor(u.role)} shadow-sm`}>
                      <Shield className="w-3 h-3 inline mr-1" />
                      {u.role}
                    </span>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    Member since {new Date(u.createdAt).getFullYear()}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        
        {filteredUsers.length === 0 && (
          <div className="py-24 text-center">
             <Users className="w-16 h-16 text-slate-200 mx-auto mb-6" />
             <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">No identities found</h3>
             <p className="text-slate-500">Your search parameters yielded zero matches in the personnel directory.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserList;
