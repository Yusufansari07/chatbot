import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Copy, Check } from '@phosphor-icons/react';
import ReactMarkdown from 'react-markdown';

function formatTime(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function shouldShowDivider(msg, prevMsg) {
  if (!prevMsg || !msg.timestamp || !prevMsg.timestamp) return false;
  return (msg.timestamp - prevMsg.timestamp) > 5 * 60 * 1000;
}

function CopyButton({ text }) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? 'Copied!' : 'Copy'}
      title={copied ? 'Copied!' : 'Copy'}
      className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 w-6 h-6 rounded-md flex items-center justify-center text-ink-400 hover:text-ink-700 hover:bg-black/5 cursor-pointer"
    >
      {copied
        ? <Check size={12} weight="bold" className="text-emerald-500" />
        : <Copy size={12} weight="regular" />
      }
    </button>
  );
}

export function MessageBubble({ message, prevMessage, isGrouped }) {
  const isUser  = message.role === 'user';
  const isError = message.isError;
  const showDivider = shouldShowDivider(message, prevMessage);

  return (
    <>
      {showDivider && message.timestamp && (
        <div className="timestamp-divider my-4">
          <span>{formatTime(message.timestamp)}</span>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className={`flex w-full ${isGrouped ? 'mb-0.5' : 'mb-3'} ${isUser ? 'justify-end' : 'justify-start'}`}
      >
        {isUser ? (
          /* ── User bubble ── */
          <div className="flex flex-col items-end gap-1 max-w-[72%] sm:max-w-[60%]">
            <div className="bg-deep-indigo text-snow-lavender px-4 py-2.5 rounded-2xl rounded-br-sm text-[14.5px] leading-relaxed font-light shadow-sm">
              <span className="whitespace-pre-wrap">{message.content}</span>
            </div>
            {!isGrouped && message.timestamp && (
              <span className="text-[11px] text-ink-400/60 pr-1">{formatTime(message.timestamp)}</span>
            )}
          </div>

        ) : (
          /* ── AI bubble ── */
          <div className={`flex items-end gap-2.5 max-w-[80%] sm:max-w-[68%] group`}>

            {/* Avatar */}
            {isGrouped ? (
              <div className="w-7 shrink-0" />
            ) : (
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm mb-0.5
                ${isError ? 'bg-red-100' : 'bg-deep-indigo/10 border border-deep-indigo/15'}`}
              >
                <Heart
                  weight="fill"
                  size={13}
                  className={isError ? 'text-red-400' : 'text-deep-indigo'}
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              {/* Sender label — only on first bubble of group */}
              {!isGrouped && (
                <span className="text-[11px] font-semibold text-ink-400 tracking-widest uppercase ml-0.5">
                  {isError ? 'Error' : 'SAFE-T'}
                </span>
              )}

              {/* Bubble */}
              <div className={`relative px-4 py-2.5 rounded-2xl rounded-tl-sm text-[14.5px] leading-relaxed shadow-sm
                ${isError
                  ? 'bg-red-50 border border-red-100 text-red-700'
                  : 'bg-white/80 border border-black/[0.06] text-ink-900'
                }`}
              >
                <div className={`font-light ${isError ? '' : 'ai-prose'}`}>
                  {isError
                    ? <span>{message.content}</span>
                    : <ReactMarkdown>{message.content}</ReactMarkdown>
                  }
                </div>
              </div>

              {/* Timestamp + copy — shown below last bubble in a group */}
              {!isGrouped && message.timestamp && (
                <div className="flex items-center gap-1.5 ml-0.5">
                  <span className="text-[11px] text-ink-400/60">{formatTime(message.timestamp)}</span>
                  {!isError && <CopyButton text={message.content} />}
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}
