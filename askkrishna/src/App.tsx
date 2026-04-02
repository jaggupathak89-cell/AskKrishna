import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  BookOpen, 
  Compass, 
  Heart, 
  Zap, 
  RefreshCw, 
  User, 
  LogOut, 
  ChevronRight,
  MessageSquare,
  Search,
  History,
  Info
} from 'lucide-react';
import { auth, db } from './firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { getGitaGuidance } from './services/geminiService';
import { Shloka, Message, Conversation } from './types';
import { INITIAL_SHLOKAS } from './constants';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [dailyShloka, setDailyShloka] = useState<Shloka>(INITIAL_SHLOKAS[0]);
  const [activeTab, setActiveTab] = useState<'chat' | 'history' | 'about'>('chat');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    
    // Set a random daily shloka
    const randomShloka = INITIAL_SHLOKAS[Math.floor(Math.random() * INITIAL_SHLOKAS.length)];
    setDailyShloka(randomShloka);

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const q = query(
        collection(db, 'conversations'),
        where('userId', '==', user.uid),
        orderBy('timestamp', 'desc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedConversations = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: (doc.data().timestamp as Timestamp).toDate()
        })) as Conversation[];
        setConversations(fetchedConversations);
      });
      
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setMessages([]);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getGitaGuidance(input, messages);
      setMessages(prev => [...prev, response]);
      
      if (user) {
        // Save to history
        await addDoc(collection(db, 'conversations'), {
          userId: user.uid,
          timestamp: serverTimestamp(),
          messages: [...messages, userMsg, response]
        });
      }
    } catch (error) {
      console.error("Error getting guidance:", error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I apologize, but I am unable to connect with the divine wisdom at this moment. Please try again later." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const categories = [
    { name: 'Stress', icon: <Zap className="w-4 h-4" />, color: 'bg-orange-500/20 text-orange-400' },
    { name: 'Purpose', icon: <Compass className="w-4 h-4" />, color: 'bg-yellow-500/20 text-yellow-400' },
    { name: 'Fear', icon: <Heart className="w-4 h-4" />, color: 'bg-red-500/20 text-red-400' },
    { name: 'Karma', icon: <RefreshCw className="w-4 h-4" />, color: 'bg-blue-500/20 text-blue-400' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050508] text-gray-200 font-sans selection:bg-amber-500/30">
      {/* Background Patterns */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1e1b4b_0%,transparent_70%)] opacity-40" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20 border border-white/10 group hover:scale-105 transition-transform duration-500">
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]" fill="currentColor">
                <path d="M12,2C12,2 9,6 9,10C9,14 12,22 12,22C12,22 15,14 15,10C15,6 12,2 12,2M12,4C13.5,6.5 14,9 14,10C14,11.5 13.5,13.5 12,16C10.5,13.5 10,11.5 10,10C10,9 10.5,6.5 12,4M12,7C12.5,8 13,9 13,10C13,11 12.5,12 12,13C11.5,12 11,11 11,10C11,9 11.5,8 12,7Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold tracking-tight text-white">
                AskKrishna
              </h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500/80 font-semibold">Divine Wisdom • Eternal Peace</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-300">{user.displayName}</p>
                  <button onClick={handleLogout} className="text-[10px] text-gray-500 hover:text-orange-400 transition-colors">Sign Out</button>
                </div>
                <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-white/10" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all text-sm font-medium group"
              >
                <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4 grayscale group-hover:grayscale-0 transition-all" />
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Left Column */}
        <div className="lg:col-span-4 space-y-8">
          {/* Daily Shloka Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            className="relative group overflow-hidden rounded-[2.5rem] bg-indigo-950/40 border border-white/10 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-700">
              <BookOpen className="w-32 h-32 text-amber-500" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 bg-amber-500/10 text-amber-400 text-[10px] font-bold rounded-full uppercase tracking-widest border border-amber-500/20">Divine Verse</span>
                <span className="text-white/30 text-xs">Chapter {dailyShloka.chapter}, Verse {dailyShloka.shloka_number}</span>
              </div>
              <p className="text-2xl font-serif text-indigo-100 leading-relaxed font-medium mb-6">
                "{dailyShloka.sanskrit}"
              </p>
              <p className="text-sm text-gray-400 leading-relaxed mb-8 italic">
                {dailyShloka.translation}
              </p>
              <button 
                onClick={() => {
                  setInput(`Please explain the deeper meaning of Chapter ${dailyShloka.chapter}, Verse ${dailyShloka.shloka_number}`);
                  setActiveTab('chat');
                }}
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-indigo-950 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                Seek Wisdom <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Navigation Tabs */}
          <div className="bg-white/5 rounded-[2rem] p-2 flex flex-col gap-1 border border-white/5 backdrop-blur-sm">
            <button 
              onClick={() => setActiveTab('chat')}
              className={cn(
                "flex items-center gap-3 px-6 py-4 rounded-2xl transition-all text-sm font-medium",
                activeTab === 'chat' ? "bg-amber-500 text-indigo-950 shadow-lg shadow-amber-500/20" : "hover:bg-white/5 text-gray-400"
              )}
            >
              <MessageSquare className="w-5 h-5" />
              Divine Dialogue
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={cn(
                "flex items-center gap-3 px-6 py-4 rounded-2xl transition-all text-sm font-medium",
                activeTab === 'history' ? "bg-amber-500 text-indigo-950 shadow-lg shadow-amber-500/20" : "hover:bg-white/5 text-gray-400"
              )}
            >
              <History className="w-5 h-5" />
              Spiritual Journey
            </button>
            <button 
              onClick={() => setActiveTab('about')}
              className={cn(
                "flex items-center gap-3 px-6 py-4 rounded-2xl transition-all text-sm font-medium",
                activeTab === 'about' ? "bg-amber-500 text-indigo-950 shadow-lg shadow-amber-500/20" : "hover:bg-white/5 text-gray-400"
              )}
            >
              <Info className="w-5 h-5" />
              About AskKrishna
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-4">Seek Guidance</h3>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((cat) => (
                <button 
                  key={cat.name}
                  onClick={() => {
                    setInput(`I am feeling ${cat.name.toLowerCase()}. Please guide me.`);
                    setActiveTab('chat');
                  }}
                  className={cn(
                    "flex flex-col gap-3 p-5 rounded-[1.5rem] border border-white/5 hover:border-amber-500/30 transition-all text-left group bg-white/5",
                    "hover:bg-amber-500/5"
                  )}
                >
                  <div className="p-2 bg-amber-500/10 rounded-lg w-fit group-hover:bg-amber-500/20 transition-colors">
                    <span className="text-amber-400">{cat.icon}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-amber-400 transition-colors">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8 flex flex-col h-[calc(100vh-12rem)]">
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col bg-white/5 rounded-3xl border border-white/5 overflow-hidden"
              >
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                      <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-orange-500" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-2">How can I guide you today?</h2>
                        <p className="text-gray-400 text-sm">Share your situation, emotions, or questions. The Gita holds answers for every struggle.</p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        {["I feel lost in my career", "How to deal with stress?", "What is my purpose?"].map(q => (
                          <button 
                            key={q}
                            onClick={() => { setInput(q); }}
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs transition-all"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((msg, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "flex flex-col gap-3",
                          msg.role === 'user' ? "items-end" : "items-start"
                        )}
                      >
                        <div className={cn(
                          "max-w-[85%] p-5 rounded-2xl text-sm leading-relaxed shadow-lg",
                          msg.role === 'user' 
                            ? "bg-amber-500 text-indigo-950 rounded-tr-none font-medium" 
                            : "bg-white/5 text-gray-200 rounded-tl-none border border-white/10 backdrop-blur-md"
                        )}>
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                        
                        {msg.shlokas && msg.shlokas.map((shloka, sIdx) => (
                          <motion.div 
                            key={sIdx}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full max-w-2xl bg-[#0d0d15] border border-amber-500/20 rounded-[2rem] overflow-hidden shadow-2xl"
                          >
                            <div className="bg-amber-500/5 px-8 py-4 border-b border-white/5 flex justify-between items-center">
                              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em]">🕉️ Divine Shloka</span>
                              <span className="text-xs text-gray-500 font-medium">Chapter {shloka.chapter}, Verse {shloka.shloka_number}</span>
                            </div>
                            <div className="p-8 space-y-8">
                              <div className="text-center">
                                <p className="text-2xl font-serif text-amber-100 leading-relaxed mb-4">{shloka.sanskrit}</p>
                                <div className="h-px w-24 bg-gradient-to-r from-transparent via-amber-500/30 to-transparent mx-auto mb-6" />
                                <p className="text-base text-gray-400 italic font-serif leading-relaxed">"{shloka.translation}"</p>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                  <h4 className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
                                    <BookOpen className="w-3 h-3" /> Meaning
                                  </h4>
                                  <p className="text-sm text-gray-300 leading-relaxed">{shloka.meaning}</p>
                                </div>
                                <div className="space-y-3">
                                  <h4 className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
                                    <Compass className="w-3 h-3" /> Guidance
                                  </h4>
                                  <p className="text-sm text-gray-300 leading-relaxed">{shloka.guidance}</p>
                                </div>
                              </div>
                              
                              <div className="pt-6 border-t border-white/5">
                                <h4 className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                  <Sparkles className="w-3 h-3" /> Modern Context
                                </h4>
                                <p className="text-sm text-gray-400 leading-relaxed bg-white/5 p-4 rounded-2xl italic border border-white/5">
                                  {shloka.modern_example}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    ))
                  )}
                  {isTyping && (
                    <div className="flex gap-2 p-4 bg-white/5 rounded-2xl rounded-tl-none w-16 items-center justify-center">
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-6 bg-[#080810] border-t border-white/5 relative">
                  {!user && (
                    <div className="absolute inset-0 z-10 bg-[#080810]/95 backdrop-blur-md flex items-center justify-center p-4">
                      <div className="flex flex-col items-center gap-4 text-center">
                        <p className="text-sm text-gray-400 font-medium">Sign in with Google to seek divine guidance</p>
                        <button 
                          onClick={handleLogin}
                          className="flex items-center gap-3 px-8 py-3 bg-amber-500 hover:bg-amber-600 text-indigo-950 rounded-full text-sm font-bold shadow-xl shadow-amber-500/20 transition-all"
                        >
                          <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4 brightness-0" />
                          Sign In with Google
                        </button>
                      </div>
                    </div>
                  )}
                  <form onSubmit={handleSendMessage} className="relative flex items-center gap-3">
                    <input 
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Share your thoughts with Krishna..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-amber-500/50 transition-all pr-16 text-gray-200 placeholder:text-gray-600"
                    />
                    <button 
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      className="absolute right-2 p-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 text-indigo-950 rounded-xl transition-all shadow-lg shadow-amber-500/20"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                  <p className="text-[10px] text-center text-gray-600 mt-4 uppercase tracking-[0.3em] font-bold">
                    Wisdom from the Eternal Bhagavad Gita
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 bg-white/5 rounded-3xl border border-white/5 p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white">Wisdom History</h2>
                  <History className="w-6 h-6 text-orange-500" />
                </div>
                
                {!user ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-400 text-sm max-w-xs">Sign in with your Google account to save and revisit your spiritual journey. (Temporary emails are not supported for security reasons.)</p>
                    <button onClick={handleLogin} className="px-6 py-2 bg-orange-500 text-white rounded-full text-sm font-bold shadow-lg shadow-orange-500/20 flex items-center gap-2">
                      <img src="https://www.google.com/favicon.ico" alt="" className="w-4 h-4 brightness-0 invert" />
                      Sign In with Google
                    </button>
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center space-y-4">
                    <p className="text-gray-500 text-sm">No past conversations found. Start your first journey today.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {conversations.map((conv) => (
                      <button 
                        key={conv.id}
                        onClick={() => {
                          setMessages(conv.messages);
                          setActiveTab('chat');
                        }}
                        className="p-4 bg-white/5 border border-white/5 hover:border-orange-500/30 rounded-2xl text-left transition-all group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] text-orange-500 font-bold uppercase tracking-wider">
                            {conv.timestamp.toLocaleDateString()}
                          </span>
                          <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-orange-500 transition-colors" />
                        </div>
                        <p className="text-sm text-gray-300 line-clamp-2 font-medium">
                          {conv.messages[0].content}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'about' && (
              <motion.div 
                key="about"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 bg-white/5 rounded-3xl border border-white/5 p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-orange-500/10 rounded-3xl flex items-center justify-center mx-auto rotate-3">
                      <Sparkles className="w-10 h-10 text-orange-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-white">About AskKrishna</h2>
                    <p className="text-orange-400 font-serif italic">"The Gita is the nectar of all the Upanishads."</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-white/5 rounded-2xl space-y-3">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-orange-500" /> Authentic Wisdom
                      </h3>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        Every response is grounded in the 700 shlokas of the Bhagavad Gita, ensuring you receive guidance that has stood the test of time.
                      </p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl space-y-3">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Zap className="w-5 h-5 text-orange-500" /> Modern Context
                      </h3>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        We bridge the gap between ancient Sanskrit verses and modern-day struggles, providing relatable examples for today's generation.
                      </p>
                    </div>
                  </div>

                  <div className="p-8 bg-gradient-to-br from-orange-500/10 to-yellow-500/5 rounded-3xl border border-orange-500/20 text-center space-y-4">
                    <h3 className="text-xl font-bold text-white">Our Mission</h3>
                    <p className="text-gray-300 leading-relaxed">
                      To provide a digital sanctuary where anyone, regardless of their background, can find clarity, peace, and direction through the eternal wisdom of Lord Krishna.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-gray-600 text-xs uppercase tracking-widest font-medium">
        <p>© 2026 AskKrishna AI • Divine Wisdom for Modern Life</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-orange-500 transition-colors">Privacy</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Terms</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Contact</a>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 153, 51, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 153, 51, 0.3);
        }
      `}</style>
    </div>
  );
}
