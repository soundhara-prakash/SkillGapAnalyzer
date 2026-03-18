"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Check for mock admin credentials
    if (email === "admin@admin.com" && password === "admin") {
      localStorage.setItem('userRole', 'admin');
      window.dispatchEvent(new Event('userRoleChanged'));
      router.push('/admin');
      return;
    }

    // Check against mock database (localStorage) from signup
    const savedEmail = localStorage.getItem('userEmail');
    const savedPassword = localStorage.getItem('userPassword');

    if (savedEmail && savedPassword) {
      if (email === savedEmail && password === savedPassword) {
        localStorage.setItem('userRole', 'student');
        window.dispatchEvent(new Event('userRoleChanged'));
        router.push('/student');
        return;
      }
    }

    // If no match found
    setError("மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது (Invalid email or password)");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-primary/20 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-1/3 left-1/4 w-72 h-72 bg-accent/20 rounded-full blur-[100px] -z-10" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">உள்நுழையவும் (Login)</h2>
          <p className="text-gray-400">தொடர உங்கள் உள்நுழைவு விவரங்களை உள்ளிடவும்</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start text-red-400 text-sm">
            <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">மின்னஞ்சல் (Email)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Mail className="h-5 w-5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="எ.கா. name@example.com"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                placeholder="உங்கள் கடவுச்சொல்லை உள்ளிடவும்"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center group"
          >
            உள்நுழைக (Log In)
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <p className="text-gray-400">
            கணக்கு இல்லையா?{' '}
            <Link href="/signup" className="text-secondary hover:text-accent font-medium hover:underline transition-all">
              இங்கே பதிவு செய்யவும் (Sign Up)
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
