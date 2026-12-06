import React from 'react';

export function KeyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 20,
        height: 20,
        padding: '0 5px',
        background: 'var(--c-badge-bg)',
        border: '1px solid var(--c-b4)',
        borderRadius: 'var(--r-sm)',
        fontSize: 12,
        fontFamily: 'var(--font-mono)',
        color: 'var(--c-t3)',
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      {children}
    </span>
  );
}
