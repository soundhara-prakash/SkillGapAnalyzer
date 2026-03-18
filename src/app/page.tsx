"use client";

import { motion } from "framer-motion";
import { Mic, ArrowRight, BookOpen, BarChart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 overflow-hidden relative">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] -z-10" />
      
      <motion.div 
        className="max-w-4xl w-full text-center z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="mb-6 flex justify-center">
          <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-sm font-medium text-gray-300">பொறியியல் மற்றும் ITI மாணவர்களுக்கானது</span>
          </div>
        </motion.div>

        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
          <span className="block text-white">உங்கள் திறனை</span>
          <span className="block mt-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent">
            குரல் வழியே அறிவோம்
          </span>
        </motion.h1>

        <motion.p variants={itemVariants} className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          TN Auto Skills-உடன் இணைந்து, தொழில்துறைக்கான உங்கள் திறன்களை எளிய தமிழில் உரையாடி மதிப்பீடு செய்யுங்கள். 
          உங்களுக்கு ஏற்ற பயிற்சிப் பிரிவுகளைக் கண்டறியுங்கள்.
        </motion.p>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/signup" 
            className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-primary rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary hover:bg-primary-dark hover:-translate-y-1 shadow-[0_0_40px_rgba(59,130,246,0.5)]"
          >
            பயணத்தை தொடங்குங்கள்
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link 
            href="/login" 
            className="group inline-flex items-center justify-center px-8 py-4 font-bold text-gray-300 transition-all duration-200 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:text-white"
          >
            உள்நுழை
          </Link>
        </motion.div>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-5xl w-full z-10"
      >
        {[
          {
            icon: <Mic className="h-8 w-8 text-primary" />,
            title: "தமிழ் மொழியில் உரையாடல்",
            desc: "எளிய தமிழில் கேள்விகள் கேட்கப்பட்டு பதில்கள் பெறப்படும்."
          },
          {
            icon: <BarChart className="h-8 w-8 text-secondary" />,
            title: "திறன் மதிப்பீடு",
            desc: "செயற்கை நுண்ணறிவு மூலம் உங்கள் தொழில்துறை திறன்கள் ஆராயப்படும்."
          },
          {
            icon: <BookOpen className="h-8 w-8 text-accent" />,
            title: "பயிற்சி பரிந்துரை",
            desc: "சிறந்த வேலைவாய்ப்பிற்கான TN Auto Skills பயிற்சிகள் பரிந்துரைக்கப்படும்."
          }
        ].map((feature, idx) => (
          <motion.div 
            key={idx}
            variants={itemVariants} 
            className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col items-center text-center"
          >
            <div className="p-3 bg-white/5 rounded-xl mb-4">
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">{feature.title}</h3>
            <p className="text-gray-400">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

