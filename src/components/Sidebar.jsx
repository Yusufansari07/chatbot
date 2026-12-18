import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  SidebarSimple,
  Plus,
  MagnifyingGlass,
  ClockCounterClockwise,
  SignOut,
  X,
  Clock,
  UserCircle,
} from '@phosphor-icons/react';

const sidebarVariants = {
  hidden:  { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 340, damping: 32 } },
};
const itemVariants = {
  hidden:  { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } },
};

function groupSessions(sessions) {
  const now       = new Date();
  const today     = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;
  const groups    = { Today: [], Yesterday: [], Older: [] };
  for (const s of sessions) {
    const ts = s.startTime || s.id;
    if      (ts >= today)     groups.Today.push(s);
    else if (ts >= yesterday) groups.Yesterday.push(s);
    else                      groups.Older.push(s);
  }
  return groups;
}

export function Sidebar({ isOpen, onClose, showToast, onNewSession, sessions = [], onLoadSession }) {
  const [search, setSearch] = React.useState('');

  const grouped = groupSessions(sessions);
  const filteredGroups = Object.fromEntries(
    Object.entries(grouped).map(([period, items]) => [
      period,
      items.filter(s => s.title.toLowerCase().includes(search.toLowerCase())),
    ])
  );
  const hasAnyResults = Object.values(filteredGroups).some(arr => arr.length > 0);

  return (
    <AnimatePresence>
      <motion.aside
        key="sidebar"
        variants={sidebarVariants}
        initial="hidden"
        animate="visible"
        aria-label="Sidebar navigation"
        className={`
          fixed md:relative z-50 md:z-auto h-full w-[270px]
          frosted-panel border-r border-white/40 flex flex-col justify-between shrink-0
          transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* ── Scrollable content ── */}
        <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar p-5 flex-1">

          {/* Brand + collapse */}
          <motion.div variants={itemVariants} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-deep-indigo flex items-center justify-center shadow-soft shrink-0">
              <Heart weight="fill" className="text-snow-lavender text-[15px]" />
            </div>
            <span className="font-medium text-[17px] text-ink-900 tracking-tight flex-1 font-serif">Buddy</span>

            {/* Mobile close */}
            <button
              onClick={onClose}
              aria-label="Close sidebar"
              className="md:hidden text-ink-400 hover:text-ink-900 hover:bg-white/60 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X weight="bold" size={17} />
            </button>

            {/* Desktop — just a spacer icon for now */}
            <button
              onClick={() => showToast?.('Collapse — coming soon!')}
              aria-label="Collapse sidebar"
              className="hidden md:flex text-ink-400 hover:text-ink-900 hover:bg-white/60 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <SidebarSimple weight="regular" size={17} />
            </button>
          </motion.div>

          {/* New Session */}
          <motion.button
            variants={itemVariants}
            onClick={onNewSession}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center gap-2 bg-deep-indigo hover:bg-ink-900 text-snow-lavender py-3 px-4 rounded-xl font-medium text-[14px] transition-colors w-full cursor-pointer shadow-deep"
          >
            <Plus weight="bold" size={16} />
            <span>New Session</span>
          </motion.button>

          {/* Search with clear button */}
          <motion.div
            variants={itemVariants}
            className="flex items-center bg-white/40 border border-white/50 rounded-xl py-2.5 px-3.5 gap-2 shadow-soft transition-all duration-300 focus-within:border-muted-lavender focus-within:shadow-[0_0_0_3px_rgba(208,205,225,0.3)]"
          >
            <MagnifyingGlass size={15} className="text-ink-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search sessions…"
              aria-label="Search sessions"
              className="border-none outline-none bg-transparent text-[13.5px] text-ink-900 flex-1 min-w-0 placeholder-ink-400 font-sans"
            />
            {/* Clear button — only visible when there's text */}
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="text-ink-400 hover:text-ink-900 transition-colors cursor-pointer shrink-0"
              >
                <X size={13} weight="bold" />
              </button>
            )}
          </motion.div>

          {/* Session History */}
          <motion.div variants={itemVariants} className="flex flex-col gap-4 flex-1">
            {/* Label */}
            <div className="flex items-center gap-2">
              <ClockCounterClockwise size={12} className="text-ink-400" />
              <span className="text-[11px] font-medium text-ink-400 tracking-wider uppercase">History</span>
            </div>

            {sessions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <ClockCounterClockwise size={28} className="text-muted-lavender" />
                <p className="text-[13px] text-ink-400 font-light leading-snug px-2">
                  Your conversations will appear here after your first session.
                </p>
              </div>
            ) : !hasAnyResults ? (
              <p className="text-[13px] text-ink-400 font-light px-1">No sessions match "{search}".</p>
            ) : (
              Object.entries(filteredGroups).map(([period, items]) =>
                items.length === 0 ? null : (
                  <div key={period} className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 px-2 mb-1">
                      <Clock size={11} className="text-ink-400" />
                      <span className="text-[10.5px] font-medium text-ink-400 tracking-wider uppercase">{period}</span>
                    </div>
                    {items.map((session) => (
                      <button
                        key={session.id}
                        onClick={() => onLoadSession?.(session)}
                        className="w-full text-left px-3 py-2 text-ink-700 hover:bg-white/60 hover:text-ink-900 text-[13px] font-light rounded-lg transition-all duration-200 cursor-pointer truncate"
                        title={session.title}
                      >
                        {session.title}
                      </button>
                    ))}
                  </div>
                )
              )
            )}
          </motion.div>




        </div>

        {/* ── User area ── */}
        <motion.div
          variants={itemVariants}
          className="border-t border-white/40 p-4 shrink-0"
        >
          <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/50 transition-all duration-200 group cursor-default">
            <div className="w-8 h-8 rounded-full bg-muted-lavender/40 border border-muted-lavender/60 flex items-center justify-center shrink-0">
              <UserCircle weight="fill" size={20} className="text-deep-indigo/60" />
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              <span className="text-[13.5px] font-medium text-ink-900 truncate tracking-tight">Guest User</span>
              <span className="text-[11.5px] text-ink-400 font-light truncate">Anonymous session</span>
            </div>
            <button
              onClick={() => showToast?.('Sign in — coming soon!')}
              aria-label="Sign in"
              className="text-ink-400 hover:text-deep-indigo transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/80"
              title="Sign in"
            >
              <SignOut weight="regular" size={16} />
            </button>
          </div>
        </motion.div>
      </motion.aside>
    </AnimatePresence>
  );
}
