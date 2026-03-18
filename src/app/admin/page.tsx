"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, BarChart3, Settings, AlertCircle, Plus, BookOpen, Loader2 } from "lucide-react";
import { db, AssessmentRecord, Role } from "@/lib/db";

export default function AdminDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [stats, setStats] = useState({
    totalAssessments: 0,
    avgScore: 0,
    readyCount: 0,
    totalSkillGaps: 0
  });
  const [recentAssessments, setRecentAssessments] = useState<AssessmentRecord[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isCreatingRole, setIsCreatingRole] = useState(false);
  const [newRole, setNewRole] = useState({ title: '', description: '', requiredSkills: '' });

  useEffect(() => {
    // We only access localStorage after component mounts on client
    db.seedIfEmpty();
    
    setStats(db.getDashboardStats());
    setRecentAssessments(db.getAllAssessments());
    setRoles(db.getAllRoles());
    
    setIsLoaded(true);
  }, []);

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.title || !newRole.requiredSkills) return;
    
    const savedRole = db.saveRole({
      title: newRole.title,
      description: newRole.description || "Custom Assessment Role",
      requiredSkills: newRole.requiredSkills,
      iconName: "Settings"
    });
    
    setRoles([...roles, savedRole]);
    setNewRole({ title: '', description: '', requiredSkills: '' });
    setIsCreatingRole(false);
  };

  const handleDeleteRole = (id: string) => {
    if (confirm("Are you sure you want to delete this role?")) {
      db.deleteRole(id);
      setRoles(roles.filter(r => r.id !== id));
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    
    const isToday = date.getDate() === today.getDate() && 
                    date.getMonth() === today.getMonth() && 
                    date.getFullYear() === today.getFullYear();
                    
    const timeString = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    
    if (isToday) return `Today, ${timeString}`;
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.getDate() === yesterday.getDate() && 
                        date.getMonth() === yesterday.getMonth() && 
                        date.getFullYear() === yesterday.getFullYear();
                        
    if (isYesterday) return `Yesterday, ${timeString}`;
    
    return `${date.toLocaleDateString()} ${timeString}`;
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  const statCards = [
    { label: "மொத்த மதிப்பீடுகள் (Total Assessments)", value: stats.totalAssessments.toLocaleString(), icon: <Users className="h-6 w-6 text-blue-500" /> },
    { label: "சராசரி தேர்ச்சி (Average Ready %)", value: `${stats.avgScore}%`, icon: <BarChart3 className="h-6 w-6 text-green-500" /> },
    { label: "திறன் இடைவெளிகள் (Skill Gaps)", value: stats.totalSkillGaps.toLocaleString(), icon: <AlertCircle className="h-6 w-6 text-red-500" /> },
    { label: "பணிக்குத் தயாரானவர்கள் (Ready to Hire)", value: stats.readyCount.toLocaleString(), icon: <BookOpen className="h-6 w-6 text-accent" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-white mb-2">நிர்வாகி டாஷ்போர்டு (Admin Dashboard)</h1>
          <p className="text-gray-400">திறன் மதிப்பீடுகள் மற்றும் தரவுகளைப் பகுப்பாய்வு செய்யவும்</p>
        </motion.div>
        
        <motion.button 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mt-4 md:mt-0 flex items-center px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-medium transition-all"
        >
          <Settings className="mr-2 h-5 w-5" />
          அமைப்புகள்
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-panel p-6 rounded-2xl border border-white/10"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-white/5 rounded-xl">
                {stat.icon}
              </div>
            </div>
            <h3 className="text-3xl font-black text-white mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-400 font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass-panel p-6 md:p-8 rounded-3xl border border-white/10"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">சமீபத்திய மதிப்பீடுகள் (Recent Assessments)</h2>
          </div>
          <div className="overflow-x-auto">
            {recentAssessments.length === 0 ? (
               <div className="text-center py-10 text-gray-400">மதிப்பீடுகள் எதுவும் கிடைக்கவில்லை (No assessments found)</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 text-sm">
                    <th className="pb-4 font-medium">ஐடி (ID)</th>
                    <th className="pb-4 font-medium px-2">மாணவர் (Student)</th>
                    <th className="pb-4 font-medium">பணி (Role)</th>
                    <th className="pb-4 font-medium px-2">மதிப்பீடு (%)</th>
                    <th className="pb-4 font-medium">நிலை (Status)</th>
                    <th className="pb-4 font-medium">நேரம் (Time)</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300 text-sm">
                  {recentAssessments.map((a, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 font-mono">{a.id}</td>
                      <td className="py-4 px-2 font-medium">{a.studentName}</td>
                      <td className="py-4 text-gray-400">{a.roleName}</td>
                      <td className="py-4 px-2">
                        <div className="flex items-center">
                          <div className="w-full max-w-[60px] bg-white/10 rounded-full h-2 mr-3">
                            <div 
                              className={`h-2 rounded-full ${a.matchScore >= 80 ? 'bg-green-500' : a.matchScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                              style={{ width: `${a.matchScore}%` }}
                            />
                          </div>
                          {a.matchScore}%
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${
                          a.status === 'Ready' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-4 text-gray-500 whitespace-nowrap">{formatDate(a.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col"
        >
          <h2 className="text-xl font-bold text-white mb-6">பணிகளை நிர்வகிக்க (Manage Roles)</h2>
          <div className="flex-grow space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {roles.map((role) => (
              <div key={role.id} className="p-4 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center group hover:bg-white/10 transition-colors">
                <div>
                  <span className="text-gray-300 font-medium block">{role.title}</span>
                  <span className="text-gray-500 text-xs mt-1 block max-w-[180px] truncate">{role.description}</span>
                </div>
                <button 
                  onClick={() => handleDeleteRole(role.id)}
                  className="text-gray-500 p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                </button>
              </div>
            ))}
          </div>
          
          {isCreatingRole ? (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 p-4 bg-black/40 border border-primary/30 rounded-xl space-y-4"
              onSubmit={handleCreateRole}
            >
              <h3 className="text-sm font-bold text-white">புதிய பணி (New Role)</h3>
              <input 
                type="text" 
                placeholder="Role Title" 
                required
                value={newRole.title}
                onChange={e => setNewRole({...newRole, title: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
              <input 
                type="text" 
                placeholder="Short Description" 
                value={newRole.description}
                onChange={e => setNewRole({...newRole, description: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
              <textarea 
                placeholder="AI Evaluation Skills (Must mention X, Y, Z...)" 
                required
                rows={3}
                value={newRole.requiredSkills}
                onChange={e => setNewRole({...newRole, requiredSkills: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-bold transition-all">Save</button>
                <button type="button" onClick={() => setIsCreatingRole(false)} className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition-all">Cancel</button>
              </div>
            </motion.form>
          ) : (
            <button 
              onClick={() => setIsCreatingRole(true)}
              className="mt-6 w-full py-4 border border-dashed border-gray-600 rounded-xl text-gray-400 hover:text-white hover:border-gray-400 hover:bg-white/5 transition-all flex justify-center items-center"
            >
              <Plus className="mr-2 h-5 w-5" />
              புதிய பணியைச் சேர் (Add Role)
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
