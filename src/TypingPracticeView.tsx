import React, { useEffect, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { KeyBadge } from './KeyBadge';

const QUOTES: Record<'short' | 'medium' | 'long', string[]> = {
  short: [
    'The only way to do great work is to love what you do.',
    'In the middle of every difficulty lies opportunity.',
    'It does not matter how slowly you go as long as you do not stop.',
    "Life is what happens when you're busy making other plans.",
    'Get busy living or get busy dying.',
    'Stay hungry, stay foolish.',
    'Either you run the day or the day runs you.',
  ],
  medium: [
    'Focus your attention on the Now and tell me what problem you have at this moment. I am not getting any answer because it is impossible to have a problem when your attention is fully in the Now.',
    'The secret of getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks and then starting on the first one.',
    "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do. So throw off the bowlines. Sail away from the safe harbor.",
    'We are what we repeatedly do. Excellence then is not an act but a habit. The key is not to prioritize what is on your schedule but to schedule your priorities.',
    'The mind is everything. What you think you become. The body achieves what the mind believes. You are never too old to set another goal or to dream a new dream.',
  ],
  long: [
    'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly; who errs, who comes short again and again.',
    "I have not failed. I've just found ten thousand ways that won't work. Many of life's failures are people who did not realize how close they were to success when they gave up. Our greatest weakness lies in giving up. The most certain way to succeed is always to try just one more time.",
  ],
};

type QuoteSize = 'short' | 'medium' | 'long';
type Status = 'idle' | 'typing' | 'done';

function pickQuote(size: QuoteSize): string {
  const arr = QUOTES[size];
  return arr[Math.floor(Math.random() * arr.length)];
}

interface Props {
  onClose: () => void;
}

export function TypingPracticeView({ onClose }: Props) {
  const [size, setSize] = useState<QuoteSize>('medium');
  const [quote, setQuote] = useState(() => pickQuote('medium'));
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [startMs, setStartMs] = useState(0);
  const [endMs, setEndMs] = useState(0);
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  const restart = useCallback(
    (newSize?: QuoteSize) => {
      const s = newSize ?? size;
      setQuote(pickQuote(s));
      setTyped('');
      setStatus('idle');
      setStartMs(0);
      setEndMs(0);
      setShowSizeMenu(false);
    },
    [size]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === 'r') {
        e.preventDefault();
        restart();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (showSizeMenu) {
        setShowSizeMenu(false);
        return;
      }
      if (status === 'done') return;
      if (e.key === 'Backspace' && !e.metaKey) {
        e.preventDefault();
        setTyped((t) => t.slice(0, -1));
        return;
      }
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (typed.length >= quote.length) return;
        const next = typed + e.key;
        if (status === 'idle') {
          setStatus('typing');
          setStartMs(Date.now());
        }
        setTyped(next);
        if (next.length === quote.length) {
          setStatus('done');
          setEndMs(Date.now());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, restart, quote, status, typed, showSizeMenu]);

  const liveWpm =
    status === 'typing' && startMs
      ? Math.round(typed.length / 5 / ((Date.now() - startMs) / 60000))
      : 0;

  const finalWpm =
    status === 'done' && startMs && endMs
      ? Math.round(typed.length / 5 / ((endMs - startMs) / 60000))
      : 0;

  const accuracy =
    typed.length > 0
      ? Math.round((typed.split('').filter((c, i) => c === quote[i]).length / typed.length) * 100)
      : 100;

  const timeSeconds =
    status === 'done' && startMs && endMs ? ((endMs - startMs) / 1000).toFixed(1) : null;

  const sizeLabel = size.charAt(0).toUpperCase() + size.slice(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '9px var(--sp-4)',
          borderBottom: '1px solid var(--c-b1)',
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: 'var(--c-badge-bg)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-sm)',
            width: 26,
            height: 26,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--c-t3)',
            flexShrink: 0,
          }}
        >
          <ChevronLeft size={14} strokeWidth={2} />
        </button>

        <div
          style={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {/* Quote size dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowSizeMenu((s) => !s)}
              style={{
                background: 'var(--c-badge-bg)',
                border: '1px solid var(--border)',
                borderRadius: '999px',
                padding: '4px 11px',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                fontSize: 11,
                fontFamily: 'var(--font-sys)',
              }}
            >
              <span style={{ color: 'var(--muted-foreground)', fontSize: 13 }}>≡</span>
              <span style={{ color: 'var(--c-t3)' }}>Quote</span>
              <span style={{ color: 'var(--c-t2)', fontWeight: 500 }}>{sizeLabel}</span>
              <span style={{ fontSize: 9, color: 'var(--c-t5)' }}>▾</span>
            </button>
            {showSizeMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--r-md)',
                  overflow: 'hidden',
                  zIndex: 10,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
                  minWidth: 90,
                }}
              >
                {(['short', 'medium', 'long'] as QuoteSize[]).map((s) => (
                  <div
                    key={s}
                    onClick={() => {
                      setSize(s);
                      restart(s);
                    }}
                    style={{
                      padding: '7px 16px',
                      fontSize: 11,
                      fontFamily: 'var(--font-sys)',
                      color: s === size ? 'var(--accent)' : 'var(--c-t2)',
                      background: s === size ? 'var(--accent-muted)' : 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live WPM / Time badge */}
          {status !== 'idle' && (
            <div
              style={{
                background: 'var(--c-badge-bg)',
                border: '1px solid var(--border)',
                borderRadius: '999px',
                padding: '4px 11px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontFamily: 'var(--font-sys)',
                color: status === 'done' ? 'var(--accent)' : 'var(--muted-foreground)',
              }}
            >
              <span>⏱</span>
              <span>{status === 'done' ? finalWpm : liveWpm} wpm</span>
            </div>
          )}
        </div>

        <span
          style={{
            fontSize: 10,
            fontFamily: 'var(--font-mono)',
            color: 'var(--c-t6)',
            flexShrink: 0,
          }}
        >
          ESC
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: '28px var(--sp-5) 32px', minHeight: 200 }}>
        {status === 'done' ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              paddingTop: 8,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 700,
                color: 'var(--accent)',
                fontFamily: 'var(--font-sys)',
                lineHeight: 1,
              }}
            >
              {finalWpm}
              <span style={{ fontSize: 18, color: 'var(--c-t3)', fontWeight: 400, marginLeft: 8 }}>
                wpm
              </span>
            </div>
            <div style={{ display: 'flex', gap: 32, marginTop: 4 }}>
              <StatBlock label="accuracy" value={`${accuracy}%`} />
              {timeSeconds && <StatBlock label="time" value={`${timeSeconds}s`} />}
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--c-t5)',
                fontFamily: 'var(--font-sys)',
                marginTop: 8,
              }}
            >
              Press <span style={{ color: 'var(--c-t3)' }}>⌘R</span> to try again
            </div>
          </div>
        ) : (
          <div
            style={{
              fontSize: 22,
              lineHeight: 1.65,
              fontFamily: 'var(--font-mono)',
              wordBreak: 'break-word',
              userSelect: 'none',
            }}
          >
            {quote.split('').map((char, i) => {
              const isTyped = i < typed.length;
              const isCurrent = i === typed.length;
              const isWrong = isTyped && typed[i] !== char;
              return (
                <span
                  key={i}
                  style={{
                    position: 'relative',
                    color: isWrong ? 'var(--accent)' : isTyped ? 'var(--foreground)' : 'var(--c-t5)',
                    background: isWrong ? 'var(--accent-dim)' : 'transparent',
                  }}
                >
                  {isCurrent && (
                    <span
                      className="typing-cursor"
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '0.1em',
                        bottom: '0.1em',
                        width: 2,
                        background: 'var(--accent)',
                        borderRadius: 1,
                      }}
                    />
                  )}
                  {char === ' ' ? '\u00A0' : char}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 var(--sp-3)',
          height: 'var(--h-footer)',
          borderTop: '1px solid var(--c-b1)',
        }}
      >
        <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--c-t5)' }}>
          {status === 'idle'
            ? 'Start typing to begin'
            : status === 'typing'
              ? `${typed.length} / ${quote.length} chars`
              : 'Complete!'}
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11,
            fontFamily: 'var(--font-mono)',
            color: 'var(--muted-foreground)',
          }}
        >
          <span>Restart Practice</span>
          <KeyBadge>⌘</KeyBadge>
          <KeyBadge>R</KeyBadge>
        </div>
      </div>
    </motion.div>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          color: 'var(--c-t2)',
          fontFamily: 'var(--font-sys)',
        }}
      >
        {value}
      </div>
      <div
        style={{ fontSize: 11, color: 'var(--c-t5)', fontFamily: 'var(--font-sys)', marginTop: 2 }}
      >
        {label}
      </div>
    </div>
  );
}
