import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, CheckSquare, Activity, Users, Settings, LogOut, Radio, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Workflows', path: '/workflows', icon: Radio },
    { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Processes', path: '/executions', icon: Activity },
  ];

  if (user?.role === 'Admin') {
    menuItems.push({ name: 'Personnel', path: '/users', icon: Users });
    menuItems.push({ name: 'Admin Config', path: '/settings', icon: Settings });
  }

  return (
    <div className="fixed left-0 top-0 h-screen w-72 bg-slate-950 text-slate-400 p-8 flex flex-col border-r border-slate-900 shadow-3xl z-40">
      <div className="flex items-center space-x-3 mb-16 px-2 group cursor-pointer">
        <div className="w-12 h-12 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/50 group-hover:rotate-12 transition-all duration-500">
          <Zap className="w-7 h-7 text-white fill-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tighter italic uppercase">Hallez.IO</h1>
          <p className="text-[10px] font-black text-indigo-400 tracking-widest uppercase opacity-60">Control Plane v1.0</p>
        </div>
      </div>

      <nav className="flex-1 space-y-3">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className={`flex items-center space-x-4 px-6 py-4 rounded-3xl font-black text-[12px] uppercase tracking-widest transition-all group relative ${
                isActive ? 'bg-indigo-600/10 text-white shadow-inner border border-indigo-500/20' : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-2 h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.8)]"
                />
              )}
              <item.icon className={`w-5 h-5 ${isActive ? 'text-indigo-400 drop-shadow-lg' : 'group-hover:text-indigo-400'}`} />
              <span className={isActive ? 'font-black' : 'font-bold'}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-6">
        <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-md relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-10">
             <div className="w-12 h-12 rounded-full bg-emerald-500 blur-2xl" />
          </div>
          <div className="flex items-center space-x-4 mb-3 relative z-10">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white italic">
              {user?.name?.[0]?.toUpperCase() || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate uppercase tracking-tight italic">{user?.name || 'System Admin'}</p>
              <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{user?.role || 'Admin'}</p>
            </div>
          </div>
          <div className="flex items-center text-[9px] font-black uppercase tracking-widest text-emerald-400 gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            System Online
          </div>
        </div>

        <button 
          onClick={logout}
          className="flex items-center space-x-4 px-6 py-5 rounded-3xl font-black text-[11px] uppercase tracking-widest text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all border border-transparent hover:border-rose-500/20 active:scale-95 group"
        >
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>LOG OUT SESSION</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
