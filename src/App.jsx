import React, { useState, Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
const Onboarding = lazy(() => import('./components/Onboarding').then(m => ({ default: m.Onboarding })));

function App() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Lifted chat state so Sidebar can see history and trigger new sessions
  const [messages, setMessages] = useState([]);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  // sessions = array of { id, title, messages, startTime }
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);

  const showToast = (message) => {
    setToast(message);
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => setToast(null), 3000);
  };

  const handleNewSession = () => {
    // Save current session if it has messages
    if (messages.length > 0) {
      const title = messages.find(m => m.role === 'user')?.content?.slice(0, 48) || 'Session';
      const sessionEntry = {
        id: activeSessionId || Date.now(),
        title,
        messages,
        startTime: sessionStartTime,
      };
      setSessions(prev => {
        const exists = prev.find(s => s.id === sessionEntry.id);
        if (exists) return prev.map(s => s.id === sessionEntry.id ? sessionEntry : s);
        return [sessionEntry, ...prev];
      });
    }
    // Start fresh
    setMessages([]);
    setSessionStartTime(null);
    setActiveSessionId(Date.now());
    setIsSidebarOpen(false);
  };

  const handleLoadSession = (session) => {
    setMessages(session.messages);
    setSessionStartTime(session.startTime);
    setActiveSessionId(session.id);
    setIsSidebarOpen(false);
  };

  return (
    <div className="relative flex w-full h-[100dvh] sm:h-[96vh] sm:w-[98vw] max-w-[1500px] sm:rounded-[32px] overflow-hidden z-10 isolate shadow-deep bg-snow-lavender">
      
      {/* Global noise overlay */}
      <div className="absolute inset-0 bg-noise pointer-events-none mix-blend-overlay z-0" />

      {/* Subtle breathing ambient light behind the app shell */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-muted-lavender/40 blur-[100px] pointer-events-none animate-breathe" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-sage-500/20 blur-[100px] pointer-events-none animate-breathe" style={{ animationDelay: '4s' }} />

      <AnimatePresence mode="wait">
        {!hasCompletedOnboarding ? (
          <motion.div
            key="onboarding"
            className="flex-1 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense fallback={<div className="flex-1 flex items-center justify-center"><div className="w-10 h-10 rounded-full border-2 border-muted-lavender border-t-deep-indigo animate-spin" /></div>}>
              <Onboarding onComplete={() => setHasCompletedOnboarding(true)} />
            </Suspense>
          </motion.div>
        ) : (
          <motion.div
            key="app"
            className="flex-1 flex overflow-hidden"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Mobile Overlay */}
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.div
                  key="overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-indigo-950/20 z-40 md:hidden backdrop-blur-sm"
                  onClick={() => setIsSidebarOpen(false)}
                />
              )}
            </AnimatePresence>

            <Sidebar
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              showToast={showToast}
              onNewSession={handleNewSession}
              sessions={sessions}
              onLoadSession={handleLoadSession}
            />
            <ChatArea
              onOpenSidebar={() => setIsSidebarOpen(true)}
              showToast={showToast}
              messages={messages}
              setMessages={setMessages}
              sessionStartTime={sessionStartTime}
              setSessionStartTime={setSessionStartTime}
              onSessionUpdated={(msgs) => {
                if (msgs.length > 0) {
                  const title = msgs.find(m => m.role === 'user')?.content?.slice(0, 48) || 'Session';
                  const id = activeSessionId || Date.now();
                  if (!activeSessionId) setActiveSessionId(id);
                  setSessions(prev => {
                    const exists = prev.find(s => s.id === id);
                    const entry = { id, title, messages: msgs, startTime: sessionStartTime };
                    if (exists) return prev.map(s => s.id === id ? entry : s);
                    return [entry, ...prev];
                  });
                }
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
          >
            <div className="frosted-glass rounded-full px-5 py-2.5 shadow-deep text-[13.5px] font-medium text-deep-indigo tracking-tight flex items-center gap-2.5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-muted-lavender animate-pulse inline-block" />
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
