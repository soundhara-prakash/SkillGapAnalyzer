"use client";

import Link from "next/link";
import { Mic, User, LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function NavBar() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Check role on mount and when pathname changes
  useEffect(() => {
    const handleStorageChange = () => {
      const role = localStorage.getItem('userRole');
      setUserRole(role);
    };

    // Initial check
    handleStorageChange();

    // Listen for custom dispatch and storage changes
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userRoleChanged', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userRoleChanged', handleStorageChange);
    };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    // We intentionally do NOT clear all of localStorage here so the mock DB persists
    setUserRole(null);
    router.push('/');
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 bg-primary/20 rounded-xl"
            >
              <Mic className="h-6 w-6 text-primary" />
            </motion.div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent hidden sm:block">
              TN Voice Skills
            </span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {!userRole ? (
              <>
                <Link 
                  href="/login" 
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  உள்நுழைக (Login)
                </Link>
                <Link 
                  href="/signup" 
                  className="hidden md:inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 hover:text-white transition-all duration-300"
                >
                  <User className="h-4 w-4" />
                  <span>பதிவு செய்க (Sign Up)</span>
                </Link>
              </>
            ) : (
              <>
                {userRole === 'admin' ? (
                  <Link 
                    href="/admin" 
                    className="flex items-center space-x-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span className="hidden sm:block">Admin</span>
                  </Link>
                ) : (
                  <Link 
                    href="/student" 
                    className="flex items-center space-x-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:block">Dashboard</span>
                  </Link>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300 transition-all duration-300"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:block">வெளியேறு (Logout)</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
