import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Chat, Lock, Sparkle, ArrowRight } from '@phosphor-icons/react';

const features = [
  {
    icon: Chat,
    title: 'Talk About Anything',
    desc: "Movies, music, studies, life, feelings — whatever's on your mind.",
    accent: 'bg-violet-50 border-violet-100',
    iconColor: 'text-violet-600',
  },
  {
    icon: Sparkle,
    title: 'Natural Conversations',
    desc: 'No scripts, no formality. Just real, honest talk.',
    accent: 'bg-emerald-50 border-emerald-100',
    iconColor: 'text-emerald-600',
  },
  {
    icon: Lock,
    title: 'Private & Respectful',
    desc: 'Your conversations are private. No judgement, ever.',
    accent: 'bg-amber-50 border-amber-100',
    iconColor: 'text-amber-600',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 28 } },
};

export function Onboarding({ onComplete }) {
  const [hasConsented, setHasConsented] = useState(false);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-bg-app sm:rounded-[28px] w-full h-full p-4 sm:p-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-snow-lavender/40 via-transparent to-snow-lavender/20 pointer-events-none" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md"
      >
        <motion.div
          variants={itemVariants}
          className="frosted-panel rounded-3xl p-8 sm:p-12 shadow-deep"
        >
          {/* Logo */}
          <motion.div variants={itemVariants} className="flex justify-center mb-7">
            <div className="w-[60px] h-[60px] rounded-full bg-white/60 border border-white/80 shadow-soft flex items-center justify-center animate-breathe">
              <Sparkle weight="fill" className="text-deep-indigo text-[26px]" />
            </div>
          </motion.div>

          {/* Headline */}
          <motion.div variants={itemVariants} className="text-center mb-8">
            <h1 className="text-[34px] sm:text-[42px] font-serif font-medium text-ink-900 tracking-tight leading-tight mb-3">
              Buddy
            </h1>
            <p className="text-ink-700 text-[15px] leading-relaxed font-light max-w-[300px] mx-auto">
              Your AI companion for conversations about anything and everything.
            </p>
          </motion.div>

          {/* Feature cards */}
          <motion.div variants={containerVariants} className="space-y-2.5 mb-7">
            {features.map(({ icon: Icon, title, desc, accent, iconColor }) => (
              <motion.div
                key={title}
                variants={itemVariants}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border ${accent} transition-all duration-200`}
              >
                <div className={`mt-0.5 ${iconColor} shrink-0`}>
                  <Icon weight="fill" size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-ink-900 text-[13.5px] mb-0.5">{title}</h3>
                  <p className="text-ink-700 text-[12.5px] leading-relaxed font-light">{desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Consent */}
          <motion.div variants={itemVariants} className="pt-5 border-t border-border-main">
            <label
              className="flex items-start gap-3 cursor-pointer select-none group"
              htmlFor="consent-cb"
            >
              <div className="relative flex items-center mt-0.5 shrink-0">
                <input
                  id="consent-cb"
                  type="checkbox"
                  className="peer sr-only"
                  checked={hasConsented}
                  onChange={(e) => setHasConsented(e.target.checked)}
                />
                <div className="w-5 h-5 border-2 border-muted-lavender/60 rounded bg-white/50 transition-all duration-300 peer-checked:bg-deep-indigo peer-checked:border-deep-indigo peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-1" />
                <svg
                  className="absolute w-5 h-5 pointer-events-none opacity-0 peer-checked:opacity-100 text-snow-lavender fill-current transition-opacity duration-200"
                  viewBox="0 0 20 20"
                >
                  <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                </svg>
              </div>
              <span className="text-[13.5px] font-light text-ink-700 leading-snug">
                I understand Buddy is an AI companion — not a human, and not a replacement for professional advice.
              </span>
            </label>

            {!hasConsented && (
              <p className="text-[12px] text-ink-400 mt-2.5 pl-8 font-light">
                Tick the box above to continue.
              </p>
            )}
          </motion.div>

          {/* CTA */}
          <motion.div variants={itemVariants} className="mt-4">
            <motion.button
              onClick={hasConsented ? onComplete : undefined}
              disabled={!hasConsented}
              aria-disabled={!hasConsented}
              whileHover={hasConsented ? { scale: 1.01 } : {}}
              whileTap={hasConsented ? { scale: 0.98 } : {}}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className={`w-full py-3.5 px-6 rounded-xl font-medium text-[15px] flex items-center justify-center gap-2 transition-all duration-300
                ${hasConsented
                  ? 'bg-deep-indigo text-snow-lavender shadow-deep cursor-pointer hover:bg-ink-900'
                  : 'bg-muted-lavender/25 text-ink-400 cursor-not-allowed select-none'
                }`}
            >
              Start Chatting
              <ArrowRight
                weight="bold"
                size={16}
                className={`transition-transform duration-300 ${hasConsented ? 'translate-x-0.5' : 'opacity-40'}`}
              />
            </motion.button>
          </motion.div>

          <motion.p variants={itemVariants} className="text-[11.5px] font-light text-center text-ink-400 mt-4">
            Your conversations stay between us.
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
}
