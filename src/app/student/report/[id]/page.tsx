"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { CheckCircle, AlertTriangle, BookOpen, ArrowRight, Award } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AssessmentReport({ params }: { params: Promise<{ id: string }> }) {
  const [result, setResult] = useState<any>(null);
  const [transcript, setTranscript] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const savedResult = localStorage.getItem('assessmentResult');
    const savedTranscript = localStorage.getItem('transcript');
    
    if (savedResult) {
      setResult(JSON.parse(savedResult));
    } else {
      router.push('/student');
    }
    
    if (savedTranscript) {
      setTranscript(savedTranscript);
    }
  }, [router]);

  if (!result) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 sm:p-8 max-w-5xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <div className="inline-flex items-center justify-center p-4 bg-primary/20 rounded-full mb-6">
          <Award className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
          திறன் மதிப்பீடு அறிக்கை
        </h1>
        <p className="text-gray-400 text-lg">
          உங்கள் குரல் அடிப்படையிலான மதிப்பீட்டின் முடிவுகள்
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-1"
        >
          <div className="glass-panel p-8 rounded-3xl border border-white/10 text-center sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6">பொருத்தம்</h2>
            <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.1)" 
                  strokeWidth="8" 
                />
                <circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke={result.matchScore >= 80 ? "#10b981" : result.matchScore >= 50 ? "#f59e0b" : "#ef4444"} 
                  strokeWidth="8" 
                  strokeDasharray={`${result.matchScore * 2.827} 282.7`} 
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-white">{result.matchScore}%</span>
              </div>
            </div>
            
            <div className={`mt-8 inline-flex items-center px-4 py-2 rounded-full font-bold ${
              result.isReady ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-primary/20 text-primary border border-primary/30'
            }`}>
              {result.isReady ? 'பணிக்கு தயார்' : 'பயிற்சி தேவை'}
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-2 space-y-8"
        >
          <div className="glass-panel p-8 rounded-3xl border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center">
              <CheckCircle className="text-green-500 mr-3 h-6 w-6" />
              கண்டறியப்பட்ட திறன்கள்
            </h3>
            {result.matchedSkills && result.matchedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {result.matchedSkills.map((skill: any, idx: number) => (
                  <span key={idx} className="px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-sm font-medium">
                    {skill.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">திறன்கள் எதுவும் சரிவர கண்டறியப்படவில்லை.</p>
            )}
          </div>

          {!result.isReady && result.missingSkills && result.missingSkills.length > 0 && (
            <div className="glass-panel p-8 rounded-3xl border border-red-500/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-bl-full -z-10" />
               <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <AlertTriangle className="text-red-500 mr-3 h-6 w-6" />
                தேவையான திறன்கள் (Skill Gaps)
              </h3>
              <ul className="space-y-3">
                {result.missingSkills.map((gap: string, idx: number) => (
                  <li key={idx} className="flex items-start text-gray-300">
                    <span className="text-red-500 mr-2 mt-1">•</span>
                    {gap}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!result.isReady && result.recommendations && result.recommendations.length > 0 && (
            <div className="glass-panel p-8 rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
               <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <BookOpen className="text-accent mr-3 h-6 w-6" />
                TN Auto Skills பரிந்துரைக்கப்பட்ட பயிற்சிகள்
              </h3>
              <div className="space-y-4">
                {result.recommendations.map((rec: any, idx: number) => (
                  <a 
                    key={idx} 
                    href={rec.link || "#"} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block p-5 bg-white/5 border border-white/10 rounded-xl group hover:bg-white/10 hover:border-accent/40 transition-all cursor-pointer shadow-sm hover:shadow-accent/10"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-grow pr-4">
                        <h4 className="text-white font-bold text-lg mb-1 group-hover:text-accent transition-colors">{rec.title}</h4>
                        <p className="text-xs font-semibold text-gray-400 mb-3 tracking-wider uppercase">வழங்குபவர்: {rec.provider}</p>
                        <p className="text-sm text-gray-300 leading-relaxed font-medium">
                          {rec.details || "இந்த பாடநெறியைப் பற்றி மேலும் அறிய இணையதளத்தைப் பார்வையிடவும்."}
                        </p>
                      </div>
                      <div className="bg-white/10 p-3 rounded-full flex-shrink-0 group-hover:bg-accent/20 group-hover:text-accent transition-colors mt-1">
                        <ArrowRight className="h-5 w-5" />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {transcript && (
            <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-4">
                  உங்கள் பதில் (Your Raw Tamil Response)
                </h3>
                <p className="text-gray-300 italic p-4 bg-white/5 rounded-xl border-l-4 border-primary/50">
                  "{transcript}"
                </p>
              </div>
              
              {result.englishTranscript && (
                <div>
                  <h3 className="text-lg font-bold text-gray-300 mb-3">
                    AI Translation (English)
                  </h3>
                  <p className="text-gray-400 p-4 bg-black/20 rounded-xl border-l-4 border-accent/50">
                    "{result.englishTranscript}"
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
      
      <div className="mt-12 text-center">
        <Link 
          href="/student" 
          className="inline-flex items-center px-8 py-4 rounded-xl border border-white/20 bg-white/5 text-white font-bold hover:bg-white/10 transition-all text-lg"
        >
          வேறு பங்கை மதிப்பீடு செய்ய (Evaluate Another Role)
        </Link>
      </div>
    </div>
  );
}
