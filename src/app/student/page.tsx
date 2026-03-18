"use client";

import { motion } from "framer-motion";
import { ArrowRight, Settings, BatteryCharging, Zap, Cpu, Wrench } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { db, Role } from "@/lib/db";

// Helper to render dynamic icons based on string names
const getIcon = (name?: string) => {
  switch (name) {
    case 'BatteryCharging': return <BatteryCharging className="h-6 w-6 text-yellow-500" />;
    case 'Zap': return <Zap className="h-6 w-6 text-orange-500" />;
    case 'Cpu': return <Cpu className="h-6 w-6 text-blue-500" />;
    case 'Wrench': return <Wrench className="h-6 w-6 text-gray-400" />;
    default: return <Settings className="h-6 w-6 text-primary" />;
  }
};

export default function StudentDashboard() {
  const [mounted, setMounted] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);

  useEffect(() => {
    // Ensure default roles exist, then fetch
    db.seedIfEmpty();
    setRoles(db.getAllRoles());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 sm:p-8 max-w-6xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          பணிப் பங்கைத் தேர்ந்தெடுக்கவும்
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
          நீங்கள் மதிப்பீடு செய்ய விரும்பும் அல்லது பயிற்சி பெற விரும்பும் தொழில்துறைப் பங்கைத் தேர்ந்தெடுக்கவும்.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role, idx) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link href={`/student/assessment/${role.id}`} className="block h-full cursor-pointer">
              <div className="h-full group glass-panel p-6 rounded-2xl border border-white/10 transition-all duration-300 hover:-translate-y-2 group-hover:border-primary/50">
                <div className="w-14 h-14 rounded-xl mb-6 flex items-center justify-center bg-white/5 group-hover:bg-primary/10 transition-colors">
                  {getIcon(role.iconName)}
                </div>
                <h2 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                  {role.title}
                </h2>
                <p className="text-gray-400 text-sm mb-6 flex-grow">
                  {role.description}
                </p>
                <div className="flex items-center text-sm font-semibold text-gray-300 group-hover:text-white transition-colors mt-auto">
                  <span>மதிப்பீட்டைத் தொடங்கு</span>
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

