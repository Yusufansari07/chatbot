import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CaretDown, DotsThree, Link as LinkIcon, DownloadSimple,
  PaperPlaneRight, Info, Sparkle,
  X, Heart, Brain, Smiley, ArrowDown,
  ChartPieSlice,
} from '@phosphor-icons/react';
import { MessageBubble } from './MessageBubble';

const MAX_CHARS = 1000;
const CHAR_WARN = 700;

const suggestions = [
  {
    icon: ChartPieSlice,
    title: 'Vent It Out',
    body: "I had the worst day ever and just need to talk about it.",
    accent: 'hover:border-violet-200 hover:bg-violet-50/30',
  },
  {
    icon: Brain,
    title: 'Recommend Something',
    body: "Suggest me a good movie or show to watch tonight.",
    accent: 'hover:border-blue-200 hover:bg-blue-50/30',
  },
  {
    icon: Smiley,
    title: 'Random Chat',
    body: "What's something interesting you know that most people don't?",
    accent: 'hover:border-emerald-200 hover:bg-emerald-50/30',
  },
];

const itemVariants = {
  hidden:  { opacity: 0, y: 14 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 26, delay: i * 0.07 },
  }),
};

function isNearBottom(el, threshold = 140) {
  if (!el) return true;
  return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
}

export function ChatArea({
  onOpenSidebar, showToast,
  messages, setMessages,
  sessionStartTime, setSessionStartTime,
  onSessionUpdated,
}) {
  const [inputVal, setInputVal]               = useState('');
  const [isTyping, setIsTyping]               = useState(false);
  const [showAboutModal, setShowAboutModal]   = useState(false);
  const [showScrollBtn, setShowScrollBtn]     = useState(false);

  const messagesEndRef      = useRef(null);
  const inputRef            = useRef(null);
  const scrollContainerRef  = useRef(null);
  const modalRef            = useRef(null);
  const wasNearBottomRef    = useRef(true);

  /* ── Smart scroll ── */
  const scrollToBottom = useCallback((force = false) => {
    if (!scrollContainerRef.current) return;
    if (force || wasNearBottomRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, isTyping, scrollToBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    wasNearBottomRef.current = isNearBottom(el);
    setShowScrollBtn(!wasNearBottomRef.current);
  }, []);

  /* ── Textarea auto-resize ── */
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height =
        inputVal === '' ? '48px' : `${Math.min(inputRef.current.scrollHeight, 200)}px`;
    }
  }, [inputVal]);

  /* ── Escape closes About modal ── */
  useEffect(() => {
    if (!showAboutModal) return;
    const onKey = (e) => { if (e.key === 'Escape') setShowAboutModal(false); };
    document.addEventListener('keydown', onKey);
    setTimeout(() => {
      const firstFocusable = modalRef.current?.querySelector('button, [href], input, [tabindex]:not([tabindex="-1"])');
      firstFocusable?.focus();
    }, 50);
    return () => document.removeEventListener('keydown', onKey);
  }, [showAboutModal]);

  /* ── Focus trap inside About modal ── */
  const handleModalKeyDown = useCallback((e) => {
    if (e.key !== 'Tab' || !modalRef.current) return;
    const focusable = Array.from(
      modalRef.current.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(el => !el.disabled);
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  }, []);

  /* ── Send ── */
  const sendMessage = useCallback(async (text) => {
    if (!text?.trim() || isTyping) return;
    text = text.trim();
    if (text.length > MAX_CHARS) return;

    const now = Date.now();
    if (!sessionStartTime) setSessionStartTime(now);

    wasNearBottomRef.current = true;
    const userMsg     = { role: 'user', content: text, timestamp: now };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputVal('');
    if (inputRef.current) inputRef.current.style.height = '48px';
    setIsTyping(true);
    setTimeout(() => inputRef.current?.focus(), 60);

    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages,
        }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();

      const aiMsg = {
        role:      'assistant',
        content:   data.response || "I wasn't able to process that. Please try again.",
        timestamp: Date.now(),
      };
      const updatedMessages = [...nextMessages, aiMsg];
      setMessages(updatedMessages);
      onSessionUpdated?.(updatedMessages);

    } catch (err) {
      const isNetworkError = err.message.includes('fetch') || err.message.includes('network') || err.message.includes('Failed');
      const aiMsg = {
        role:      'assistant',
        content:   isNetworkError
          ? "Couldn't reach the server. Your message wasn't lost — check your connection and try again."
          : `Something went wrong on our end (${err.message}). Please try again in a moment.`,
        isError:   true,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [isTyping, messages, sessionStartTime, setMessages, setSessionStartTime, onSessionUpdated]);

  const handleSend = (e) => { e?.preventDefault(); sendMessage(inputVal); };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  /* ── Input area ── */
  const charCount      = inputVal.length;
  const showCharCount  = charCount > CHAR_WARN;
  const charsRemaining = MAX_CHARS - charCount;
  const isOverLimit    = charCount > MAX_CHARS;

  const inputArea = useMemo(() => (
    <div className="w-full">
      <div className={`frosted-glass rounded-2xl p-3.5 shadow-deep transition-all duration-300
        focus-within:border-muted-lavender focus-within:shadow-[0_0_0_4px_rgba(208,205,225,0.25)]
        border ${isOverLimit ? 'border-red-300' : 'border-white/50'}`}
      >
        <div className="relative">
          <textarea
            ref={inputRef}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isTyping}
            placeholder={isTyping ? '' : "Type a message…"}
            aria-label="Type your message"
            aria-describedby="input-hint"
            className="w-full border-none bg-transparent resize-none outline-none font-sans text-[15.5px] text-ink-900 placeholder-ink-400/70 min-h-[48px] max-h-[200px] overflow-y-auto leading-relaxed pr-14 disabled:cursor-not-allowed"
            rows={1}
          />

          {/* Send button */}
          <AnimatePresence>
            {inputVal.trim().length > 0 && !isTyping && !isOverLimit && (
              <motion.button
                key="send-btn"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                onClick={handleSend}
                aria-label="Send message"
                className="absolute right-0 bottom-0 w-10 h-10 rounded-xl bg-deep-indigo text-snow-lavender flex items-center justify-center shadow-soft cursor-pointer hover:bg-ink-900 active:scale-95 transition-all"
              >
                <PaperPlaneRight weight="fill" size={16} className="translate-x-px" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Character count + keyboard hint */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted-lavender/20">
          <p id="input-hint" className="text-[11.5px] text-ink-400/70 select-none">
            {isTyping
              ? 'Buddy is typing…'
              : <span>Enter <span className="opacity-60">to send</span> · Shift+Enter <span className="opacity-60">for new line</span></span>
            }
          </p>
          {showCharCount && (
            <span className={`text-[11.5px] font-medium tabular-nums transition-colors ${isOverLimit ? 'text-red-500' : 'text-ink-400'}`}>
              {charsRemaining < 0 ? `-${Math.abs(charsRemaining)}` : charsRemaining}
            </span>
          )}
        </div>
      </div>
    </div>
  ), [inputVal, isTyping, isOverLimit, showCharCount, charsRemaining, handleSend, handleKeyDown]);

  /* ── Render ── */
  return (
    <main className="flex-1 flex flex-col bg-bg-app sm:rounded-r-[28px] relative md:border-l border-border-main z-10 w-full overflow-hidden">

      {/* ── Header ── */}
      <header className="h-[64px] flex items-center justify-between px-4 md:px-6 shrink-0 z-20 sticky top-0 glass border-b border-white/60">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenSidebar}
            aria-label="Open navigation sidebar"
            className="md:hidden p-2.5 -ml-1 text-ink-700 hover:bg-white/60 rounded-xl transition-colors cursor-pointer"
          >
            <div className="space-y-[5px]">
              <div className="w-[18px] h-[2px] bg-current rounded-full" />
              <div className="w-[18px] h-[2px] bg-current rounded-full" />
              <div className="w-[12px] h-[2px] bg-current rounded-full" />
            </div>
          </button>

          <div className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-white/60 border border-border-main shadow-sm">
            <div className="w-6 h-6 bg-gradient-to-br from-brand-400 to-brand-600 rounded-md flex items-center justify-center shrink-0">
              <Heart weight="fill" className="text-white text-[11px]" />
            </div>
            <span className="font-semibold text-[13.5px] tracking-tight hidden sm:inline text-text-main">Buddy</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => { e.preventDefault(); showToast?.('Share — coming soon!'); }}
            aria-label="Share conversation"
            className="hidden sm:flex w-8 h-8 items-center justify-center bg-white/60 border border-border-main text-text-secondary rounded-xl cursor-pointer hover:bg-white transition-colors shadow-sm"
            title="Share"
          >
            <LinkIcon weight="bold" size={15} />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); showToast?.('Export — coming soon!'); }}
            aria-label="Export chat"
            className="hidden sm:flex w-8 h-8 items-center justify-center bg-white/60 border border-border-main text-text-secondary rounded-xl cursor-pointer hover:bg-white transition-colors shadow-sm"
            title="Export"
          >
            <DownloadSimple weight="bold" size={15} />
          </button>
          <button
            onClick={() => setShowAboutModal(true)}
            aria-label="About Buddy"
            className="w-8 h-8 items-center justify-center bg-white/60 border border-border-main text-text-secondary rounded-xl cursor-pointer hover:bg-white transition-colors shadow-sm flex"
            title="About"
          >
            <Info weight="bold" size={15} />
          </button>
        </div>
      </header>

      {/* ── Empty state ── */}
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
          <div className="w-full max-w-[740px] mx-auto px-4 md:px-6 flex flex-col items-center justify-center min-h-full py-10">

            {/* Orb */}
            <motion.div custom={0} variants={itemVariants} initial="hidden" animate="visible" className="mb-6">
              <div className="w-20 h-20 rounded-full bg-white/60 border border-white/80 shadow-soft flex items-center justify-center animate-breathe">
                <Heart weight="fill" className="text-deep-indigo text-[32px]" />
              </div>
            </motion.div>

            {/* Headline */}
            <motion.div custom={1} variants={itemVariants} initial="hidden" animate="visible" className="text-center mb-10 px-2">
              <h1 className="text-[34px] md:text-[44px] font-serif font-medium tracking-tight text-ink-900 mb-3 leading-tight">
                Hey, what's up?
              </h1>
              <p className="text-[15px] md:text-[17px] text-ink-700 font-light max-w-[380px] mx-auto leading-relaxed">
                Talk about anything — I'm here to chat.
              </p>
            </motion.div>

            {/* Suggestion cards */}
            <motion.div
              custom={2} variants={itemVariants} initial="hidden" animate="visible"
              className="w-full mb-8"
            >
              <div className="flex md:grid md:grid-cols-3 gap-3 overflow-x-auto pb-2 md:pb-0 snap-x snap-mandatory md:snap-none no-scrollbar">
                {suggestions.map(({ icon: Icon, title, body, accent }) => (
                  <motion.button
                    key={title}
                    onClick={() => sendMessage(body)}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    className={`frosted-glass border border-white/50 ${accent} rounded-2xl p-4 cursor-pointer transition-all duration-200 group shadow-soft text-left shrink-0 snap-start w-[230px] md:w-auto`}
                    aria-label={`Suggest: ${title}`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/60 flex items-center justify-center mb-3 shadow-sm">
                      <Icon weight="duotone" size={20} className="text-ink-900" />
                    </div>
                    <h3 className="text-[14px] font-semibold text-ink-900 mb-1 tracking-tight">{title}</h3>
                    <p className="text-[12.5px] text-ink-700 leading-relaxed font-light">{body}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Input */}
            <motion.div custom={3} variants={itemVariants} initial="hidden" animate="visible" className="w-full">
              {inputArea}
            </motion.div>
          </div>
        </div>

      ) : (
        /* ── Active chat ── */
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">

          {/* Messages */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 md:px-10 pt-6 pb-2 custom-scrollbar"
          >
            <div className="w-full max-w-[720px] mx-auto flex flex-col">
              {messages.map((msg, i) => {
                const prev = messages[i - 1] ?? null;
                const isGrouped =
                  prev !== null &&
                  prev.role === msg.role &&
                  msg.timestamp && prev.timestamp &&
                  (msg.timestamp - prev.timestamp) < 2 * 60 * 1000;
                return (
                  <MessageBubble
                    key={i}
                    message={msg}
                    prevMessage={prev}
                    isGrouped={!!isGrouped}
                  />
                );
              })}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2.5 mb-4"
                  >
                    <div className="w-8 h-8 bg-deep-indigo rounded-lg flex items-center justify-center shadow-soft shrink-0">
                      <Heart weight="fill" className="text-snow-lavender text-[13px]" />
                    </div>
                    <div className="frosted-glass border border-white/50 rounded-2xl rounded-tl-sm px-4 py-3 shadow-soft flex items-center gap-1">
                      {[0,1,2,3,4].map(n => (
                        <div key={n} className="waveform-bar" style={{ animationDelay: `${n * 0.1}s` }} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} className="h-2" />
            </div>
          </div>

          {/* Scroll-to-bottom button */}
          <AnimatePresence>
            {showScrollBtn && (
              <motion.button
                key="scroll-btn"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                onClick={() => scrollToBottom(true)}
                aria-label="Jump to latest message"
                className="absolute bottom-[130px] right-5 z-30 w-9 h-9 bg-white border border-white/60 rounded-full shadow-elevated flex items-center justify-center text-ink-700 hover:bg-snow-lavender cursor-pointer"
              >
                <ArrowDown size={15} weight="bold" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Input bar */}
          <div className="w-full px-4 md:px-10 pb-5 pt-3 bg-gradient-to-t from-snow-lavender via-snow-lavender/90 to-transparent shrink-0">
            <div className="w-full max-w-[720px] mx-auto">
              {inputArea}
            </div>
          </div>
        </div>
      )}

      {/* ── About Modal ── */}
      <AnimatePresence>
        {showAboutModal && (
          <motion.div
            key="about-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-deep-indigo/20 backdrop-blur-sm"
            onClick={() => setShowAboutModal(false)}
          >
            <motion.div
              ref={modalRef}
              onKeyDown={handleModalKeyDown}
              initial={{ opacity: 0, scale: 0.93, y: 16 }}
              animate={{ opacity: 1, scale: 1,    y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="frosted-panel rounded-3xl p-8 max-w-sm w-full shadow-deep border border-white/50 relative"
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="about-title"
            >
              <button
                onClick={() => setShowAboutModal(false)}
                aria-label="Close About modal"
                className="absolute top-4 right-4 text-ink-400 hover:text-ink-900 p-1.5 rounded-lg hover:bg-white/50 transition-colors cursor-pointer"
              >
                <X weight="bold" size={16} />
              </button>

              <div className="w-11 h-11 bg-deep-indigo rounded-xl flex items-center justify-center mb-5 shadow-soft">
                <Sparkle weight="fill" className="text-snow-lavender text-xl" />
              </div>

              <h3 id="about-title" className="text-[22px] font-serif font-medium text-ink-900 mb-2 tracking-tight">
                About Buddy
              </h3>
              <p className="text-ink-700 text-[14.5px] font-light leading-relaxed mb-5">
                I'm an AI companion you can talk to about anything — daily life, movies, studies, feelings, random thoughts, whatever's on your mind.
              </p>

              <div className="bg-white/50 rounded-2xl p-4 border border-white/60">
                <h4 className="font-semibold text-ink-900 text-[13.5px] mb-2">What I can't do</h4>
                <ul className="text-[13px] text-ink-700 font-light space-y-1.5 list-disc pl-4">
                  <li>Replace real human connection</li>
                  <li>Provide medical or clinical diagnoses</li>
                  <li>Access the internet or remember past sessions</li>
                </ul>
              </div>

              <p className="text-[11.5px] font-light text-center text-ink-400 mt-4">
                Conversations are private and not stored permanently.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
