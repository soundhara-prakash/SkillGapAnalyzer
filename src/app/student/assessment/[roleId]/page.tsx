"use client";

import { useState, useEffect, useRef, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2, ArrowRight, Loader2, Play, CheckCircle2, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { db } from "@/lib/db";

// Define Speech Recognition types to avoid TS errors
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface ChatMessage {
  role: 'ai' | 'user';
  content: string;
}

const getAudioUrl = (text: string) => {
  return `/api/tts?text=${encodeURIComponent(text)}`;
};

export default function Assessment({ params }: { params: Promise<{ roleId: string }> }) {
  const resolvedParams = use(params);
  const roleId = resolvedParams.roleId;

  const router = useRouter();
  const [stage, setStage] = useState<'intro' | 'interview' | 'analyzing'>('intro');
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  
  // State for continuous conversation
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, currentTranscript, isThinking]);

  useEffect(() => {
    // Initialize Speech Recognition
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'ta-IN';

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscriptPiece = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscriptPiece += event.results[i][0].transcript + ' ';
            }
          }
          
          if (finalTranscriptPiece) {
             setCurrentTranscript(prev => prev + finalTranscriptPiece);
          }
        };

        recognitionRef.current.onstart = () => setIsRecording(true);
        recognitionRef.current.onend = () => setIsRecording(false);

        recognitionRef.current.onerror = (event: any) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            alert("மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டுள்ளது. உலாவி அமைப்புகளில் (Browser Settings) அனுமதி வழங்கவும்.");
            setIsRecording(false);
          } else if (event.error === 'aborted' || event.error === 'no-speech' || event.error === 'network') {
            setIsRecording(false);
          }
        };
      }
    }
    
    return () => {
      if (recognitionRef.current && isRecording) recognitionRef.current.stop();
    };
  }, [isRecording]);

  const toggleRecording = (forceStart = false) => {
    if (isRecording && !forceStart) {
      if (recognitionRef.current) {
         try { recognitionRef.current.abort(); } catch(e){}
         try { recognitionRef.current.stop(); } catch(e){}
      }
      setIsRecording(false);
    } else {
      if (!isRecording) {
        try {
          recognitionRef.current?.start();
          setIsRecording(true);
        } catch (e) {
          console.error("Mic start error:", e);
        }
      }
    }
  };

  const callInterviewApi = async (history: ChatMessage[]) => {
    setIsThinking(true);
    try {
      const allRoles = db.getAllRoles();
      const currentRole = allRoles.find(r => r.id === roleId);
      const roleRequirements = currentRole?.requiredSkills || "Evaluate general communication skills.";

      const response = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId, roleRequirements, history })
      });

      const result = await response.json();
      setIsThinking(false);

      if (result.isComplete) {
        // Handle Final Evaluation
        setStage('analyzing');
        
        const evaluation = result.evaluation;
        const formattedRoleName = roleId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        
        db.saveAssessment({
          roleId,
          roleName: formattedRoleName,
          studentName: "Current User",
          matchScore: evaluation.matchScore,
          status: evaluation.isReady ? 'Ready' : 'Needs Training',
          missingSkillsCount: evaluation.missingSkills?.length || 0
        });
        
        localStorage.setItem('assessmentResult', JSON.stringify(evaluation));
        
        // Save full chat history to transcript for the report page to display
        const fullTranscriptText = history.map(h => `${h.role === 'ai' ? 'AI: ' : 'You: '}${h.content}`).join('\n\n');
        localStorage.setItem('transcript', fullTranscriptText);
        
        router.push(`/student/report/${roleId}`);
      } else {
        // Handle Next Turn
        const newQuestion = result.nextQuestion;
        const newHistory = [...history, { role: 'ai', content: newQuestion } as ChatMessage];
        setChatHistory(newHistory);
      }
    } catch (error) {
      console.error("API Error", error);
      setIsThinking(false);
      alert("ஏதோ பிழை ஏற்பட்டுள்ளது. மீண்டும் முயற்சிக்கவும்.");
    }
  };

  const startInterview = () => {
    setStage('interview');
    // Call API with empty history to get the first question
    callInterviewApi([]);
  };

  const submitAnswer = () => {
    if (!currentTranscript.trim()) return;
    if (isRecording) toggleRecording(false);
    
    // Append user's transcript to history
    const updatedHistory = [...chatHistory, { role: 'user', content: currentTranscript } as ChatMessage];
    setChatHistory(updatedHistory);
    setCurrentTranscript(''); // Clear buffer
    
    // Trigger AI response
    callInterviewApi(updatedHistory);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 flex flex-col items-center justify-center relative">
      <div className="max-w-4xl w-full">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
             <motion.div 
               key="intro"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="glass-panel text-center p-10 rounded-3xl border border-white/10"
             >
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Volume2 className="h-10 w-10 text-primary" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-4">தமிழ் குரல் திறன் மதிப்பீடு</h1>
                <p className="text-gray-400 mb-8 max-w-lg mx-auto leading-relaxed">
                  கணினி உங்களுடன் நேரடி உரையாடலைத் (Interview) தொடங்கும். கேள்விகளைக் கேட்டு, உங்கள் பதில்களைப் பொறுத்து அடுத்தடுத்த கேள்விகளைக் கேட்கும்.
                </p>
                <button
                  onClick={startInterview}
                  className="inline-flex items-center px-8 py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark transition-all transform hover:-translate-y-1 shadow-[0_0_30px_rgba(59,130,246,0.3)]"
                >
                  <Play className="mr-2 h-5 w-5 fill-current" />
                  நேர்காணலைத் தொடங்கு
                </button>
             </motion.div>
          )}

          {stage === 'interview' && (
             <motion.div 
               key="interview"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="w-full flex flex-col h-[75vh]"
             >
                {/* Chat History Container */}
                <div className="flex-grow overflow-y-auto space-y-6 pb-20 pr-2 custom-scrollbar">
                  {chatHistory.map((msg, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        {/* Avatar */}
                        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'}`}>
                          {msg.role === 'user' ? <User className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                        </div>
                        
                        {/* Message Bubble */}
                        <div className={`p-4 rounded-2xl md:rounded-3xl shadow-sm ${
                          msg.role === 'user' 
                            ? 'bg-accent/10 border border-accent/20 text-white rounded-tr-none' 
                            : 'glass-panel border-white/10 text-gray-200 rounded-tl-none'
                        }`}>
                          <p className="text-lg leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                          
                          {/* If it's the latest AI message, show the auto-playing audio element */}
                          {msg.role === 'ai' && idx === chatHistory.length - 1 && (
                            <div className="mt-4 pt-4 border-t border-white/10">
                              <audio 
                                ref={audioRef}
                                src={getAudioUrl(msg.content)}
                                autoPlay
                                controls
                                className="w-full h-8 outline-none rounded-full"
                                onPlay={() => setIsAiSpeaking(true)}
                                onPause={() => setIsAiSpeaking(false)}
                                onEnded={() => {
                                  setIsAiSpeaking(false);
                                  if (!isRecording && !isThinking) toggleRecording(true);
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* AI Thinking Indicator */}
                  {isThinking && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-full justify-start">
                      <div className="flex items-start gap-3">
                        <div className="shrink-0 w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                          <Volume2 className="h-5 w-5 animate-pulse" />
                        </div>
                        <div className="glass-panel border-white/10 text-gray-200 rounded-2xl rounded-tl-none p-4 flex items-center space-x-2">
                          <Loader2 className="h-5 w-5 text-primary animate-spin" />
                          <span className="text-sm font-medium text-gray-400">சிந்திக்கிறது (Thinking)...</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Current Active Recording Transcript */}
                  {currentTranscript && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-full justify-end">
                      <div className="max-w-[85%] flex items-start flex-row-reverse gap-3">
                        <div className="shrink-0 w-10 h-10 rounded-full bg-accent/20 text-accent flex items-center justify-center">
                          <User className="h-5 w-5" />
                        </div>
                        <div className="p-4 rounded-2xl bg-black/40 border border-red-500/30 text-white rounded-tr-none min-w-[150px]">
                          <p className="text-lg leading-relaxed whitespace-pre-wrap text-gray-300 italic">{currentTranscript}</p>
                          {isRecording && (
                            <div className="flex justify-end space-x-1 mt-2">
                              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <div ref={chatBottomRef} className="h-4" />
                </div>

                {/* Bottom Input Controls */}
                <div className="shrink-0 pt-4 border-t border-white/10 mt-auto bg-slate-900/80 backdrop-blur-md rounded-t-3xl md:rounded-3xl md:bg-transparent md:backdrop-blur-none p-4">
                   <div className="flex items-center justify-between gap-4 bg-white/5 p-2 pr-4 rounded-full border border-white/10 glass-panel">
                      
                      {/* Mic Button */}
                      <button
                        onClick={() => toggleRecording(false)}
                        disabled={isAiSpeaking || isThinking}
                        className={`shrink-0 relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                          isRecording 
                            ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' 
                            : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white disabled:opacity-50'
                        }`}
                      >
                        {isRecording ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                      </button>

                      <div className="flex-grow text-center text-sm">
                        {isThinking ? (
                          <span className="text-primary italic animate-pulse">காத்திருக்கவும்...</span>
                        ) : isAiSpeaking ? (
                          <span className="text-gray-400">AI பேசுகிறது...</span>
                        ) : isRecording ? (
                          <span className="text-red-400 font-medium">முடிந்ததும் 'அனுப்பு' என்பதை அழுத்தவும்</span>
                        ) : (
                          <span className="text-gray-500">பேச மைக்ரோஃபோனைத் தட்டவும்</span>
                        )}
                      </div>

                      {/* Send Button */}
                      <button
                        onClick={submitAnswer}
                        disabled={currentTranscript.length < 2 || isAiSpeaking || isThinking}
                        className="shrink-0 relative w-12 h-12 rounded-full flex items-center justify-center bg-accent text-white transition-all disabled:opacity-50 disabled:bg-gray-700 hover:bg-accent-dark shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:shadow-none"
                      >
                        <ArrowRight className="h-5 w-5" />
                      </button>
                   </div>
                </div>
             </motion.div>
          )}

          {stage === 'analyzing' && (
             <motion.div 
               key="analyzing"
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="glass-panel p-12 rounded-3xl border border-white/10 flex flex-col items-center text-center space-y-6"
             >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                  <Loader2 className="h-16 w-16 text-primary animate-spin relative z-10" />
                </div>
                <h2 className="text-2xl font-bold text-white">பதில்கள் பகுப்பாய்வு செய்யப்படுகின்றன...</h2>
                <p className="text-gray-400 max-w-md">உங்கள் முழுமையான நேர்காணலை AI மதிப்பிடுகிறது, தயவுசெய்து காத்திருக்கவும்.</p>
             </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
