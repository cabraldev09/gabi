import React from 'react';

export function OptionChips({ label, options = [], value, onChange, disabled = false }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label ? <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '.06em', textTransform: 'uppercase' }}>{label}</span> : null}
      <div role="radiogroup" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          const on = opt.value === value;
          return (
            <button key={opt.value} type="button" role="radio" aria-checked={on} disabled={disabled || opt.disabled}
              onClick={() => onChange && onChange(opt.value)}
              style={{
                minHeight: 44, minWidth: 44, padding: '0 14px', borderRadius: 'var(--radius-pill)', cursor: 'pointer',
                fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: on ? 800 : 600,
                background: on ? 'var(--magenta-50)' : 'var(--surface-card)',
                color: on ? 'var(--magenta-800)' : 'var(--text-body)',
                border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)',
                opacity: opt.disabled ? .5 : 1,
              }}>{opt.label}</button>
          );
        })}
      </div>
    </div>
  );
}
