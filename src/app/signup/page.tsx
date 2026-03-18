"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, GraduationCap, ArrowRight, Briefcase } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Signup() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    education: "iti",
    department: "mechanical"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save the user's details for the MVP simulation
    localStorage.setItem('userName', formData.fullName);
    localStorage.setItem('userEmail', formData.email);
    localStorage.setItem('userPhone', formData.phone);
    localStorage.setItem('userPassword', formData.password);
    localStorage.setItem('userEducation', formData.education);
    localStorage.setItem('userDepartment', formData.department);
    localStorage.setItem('userRole', 'student'); // Default to student on signup
    
    // Dispatch event so NavBar updates instantly
    window.dispatchEvent(new Event('userRoleChanged'));

    // Redirect to login
    router.push('/login');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/20 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent/20 rounded-full blur-[100px] -z-10" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">பதிவு செய்க (Sign Up)</h2>
          <p className="text-gray-400">திறன் மேம்பாட்டுப் பயணத்தைத் தொடங்க உங்கள் விவரங்களை உள்ளிடவும்</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">முழு பெயர் (Full Name)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <User className="h-5 w-5" />
              </div>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="எ.கா. வீராசாமி"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">மின்னஞ்சல் (Email)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Mail className="h-5 w-5" />
              </div>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="எ.கா. name@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">தொலைபேசி எண் (Phone Number)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Phone className="h-5 w-5" />
              </div>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="எ.கா. 9876543210"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">கடவுச்சொல் (Password)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Lock className="h-5 w-5" />
              </div>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="உங்கள் கடவுச்சொல்லை உள்ளிடவும்"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">கல்வித் தகுதி (Education Qualification)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <GraduationCap className="h-5 w-5" />
              </div>
              <select
                value={formData.education}
                onChange={(e) => setFormData({...formData, education: e.target.value})}
                className="w-full bg-[#111] border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all cursor-pointer"
              >
                <option value="iti">ஐடிஐ (ITI)</option>
                <option value="diploma">டிப்ளமோ (Diploma)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">துறை (Department)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Briefcase className="h-5 w-5" />
              </div>
              <select
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                className="w-full bg-[#111] border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all cursor-pointer"
              >
                <option value="mechanical">மெக்கானிக்கல் (Mechanical)</option>
                <option value="automobile">ஆட்டோமொபைல் (Automobile)</option>
                <option value="electrical">எலக்ட்ரிக்கல் / எலக்ட்ரானிக்ஸ் (EEE / ECE)</option>
                <option value="cnc">சிஎன்சி / மெஷினிஸ்ட் (CNC / Machinist)</option>
                <option value="welding">வெல்டிங் (Welding / Fitter)</option>
                <option value="other">மற்றவை (Other)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center group"
          >
            சமர்ப்பிக்க (Submit)
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <p className="text-gray-400">
            ஏற்கனவே கணக்கு உள்ளதா?{' '}
            <Link href="/login" className="text-primary hover:text-accent font-medium hover:underline transition-all">
              உள்நுழையவும் (Login)
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
