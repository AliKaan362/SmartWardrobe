import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';
import Auth from './components/Auth';
import WeatherHeader from './components/WeatherHeader';
import Wardrobe from './components/Wardrobe';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
      } catch (err) {
        console.error('Supabase key error or network failure:', err);
      } finally {
        setLoading(false);
      }
    };
    
    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const isConfigured = (import.meta as any).env.VITE_SUPABASE_URL && !(import.meta as any).env.VITE_SUPABASE_URL.includes('placeholder');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        >
          <RefreshCw className="w-10 h-10 text-black opacity-20" />
        </motion.div>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 p-6">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl max-w-md text-center border border-slate-100">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RefreshCw className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Yapılandırma Gerekiyor</h2>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Uygulamanın çalışması için <b>Supabase</b> anahtarlarını <b>Settings &gt; Secrets</b> panelinden tanımlamanız gerekmektedir.
          </p>
          <div className="bg-slate-50 p-4 rounded-xl text-left text-xs font-mono text-slate-400 space-y-2">
            <div>VITE_SUPABASE_URL</div>
            <div>VITE_SUPABASE_ANON_KEY</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-indigo-100 selection:text-indigo-900 font-sans flex flex-col">
      <AnimatePresence mode="wait">
        {!session ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center"
          >
            <Auth />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <WeatherHeader userEmail={session.user.email} />
            <main className="flex-1 container mx-auto px-4 md:px-0">
               <Wardrobe />
            </main>
            <footer className="h-8 bg-slate-800 text-[10px] text-slate-400 px-6 flex items-center justify-between uppercase tracking-widest shrink-0">
              <div>Sistem Durumu: Bağlı (Supabase Cloud)</div>
              <div>Powered by Gemini AI • Wardrobe v2.1.0</div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
