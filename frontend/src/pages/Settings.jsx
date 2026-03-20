import { Settings as SettingsIcon, Shield, Database, Bell, Layout, Activity } from 'lucide-react';

const SettingsCard = ({ title, icon: Icon, description }) => (
  <div className="card glass p-6 border-slate-200/60 hover:border-indigo-500/30 group cursor-pointer transition-all">
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white group-hover:bg-indigo-600 transition-colors">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter italic">{title}</h3>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </div>
  </div>
);

const Settings = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header>
        <div className="flex items-center space-x-2 text-indigo-600 font-bold mb-2 uppercase tracking-widest text-xs">
          <SettingsIcon className="w-4 h-4" />
          <span>System Parameters</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase underline decoration-indigo-200 decoration-8 underline-offset-8">Admin Config</h1>
        <p className="text-lg text-slate-500 mt-2">Global infrastructure controls and security parameters</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SettingsCard 
          title="Engine Configuration" 
          icon={Activity} 
          description="Manage workflow retry logic, timeouts, and execution concurrency." 
        />
        <SettingsCard 
          title="Database Schema" 
          icon={Database} 
          description="View and optimize MongoDB collections and field indexing." 
        />
        <SettingsCard 
          title="Security & Auth" 
          icon={Shield} 
          description="Configure JWT expiration, password policies, and role permissions." 
        />
        <SettingsCard 
          title="UI Customization" 
          icon={Layout} 
          description="Theme parameters, glassmorphism intensity, and branding controls." 
        />
        <SettingsCard 
          title="Global Notifications" 
          icon={Bell} 
          description="SMTP settings for automated email alerts and Slack integrations." 
        />
      </div>

      <div className="card glass border-slate-200/60 p-8 mt-12">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter italic mb-4">System Information</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Version</p>
            <p className="font-bold text-slate-700">v1.2.4-stable</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Environment</p>
            <p className="font-bold text-emerald-600 flex items-center">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
              Production
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Backup</p>
            <p className="font-bold text-slate-700">12m ago</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deployment ID</p>
            <p className="font-mono text-xs text-indigo-500 font-bold">HLZ-829-PXQ</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
