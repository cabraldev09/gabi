import React from 'react';
import { Icon } from './Icon.jsx';

const V = {
  natal: { bg: 'var(--natal-pinho-500)', fg: 'var(--creme-50)', border: 'var(--natal-dourado-500)', icon: 'blossom', label: 'Edição de Natal' },
  'mais-pedido': { bg: 'var(--tangerina-100)', fg: 'var(--tangerina-800)', border: 'var(--tangerina-300)', icon: 'heart', label: 'Mais pedido' },
  esgotado: { bg: 'var(--creme-50)', fg: 'var(--marrom-900)', border: 'var(--marrom-300)', icon: null, label: 'Esgotado' },
  prazo: { bg: 'var(--oliva-100)', fg: 'var(--oliva-700)', border: '#CBD1B0', icon: 'calendar', label: 'Encomenda até' },
};

export function Badge({ variant = 'mais-pedido', date, children, size = 'md' }) {
  const v = V[variant] || V['mais-pedido'];
  const label = children || (variant === 'prazo' ? `${v.label} ${date || '[DATA]'}` : v.label);
  const sm = size === 'sm';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      height: sm ? 22 : 26, padding: sm ? '0 9px' : '0 11px', boxSizing: 'border-box',
      borderRadius: 'var(--radius-pill)', background: v.bg, color: v.fg, border: `1px solid ${v.border}`,
      fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: sm ? 11 : 12, letterSpacing: '.04em', whiteSpace: 'nowrap',
      textDecoration: variant === 'esgotado' ? 'none' : undefined,
    }}>
      {v.icon === 'blossom' ? <svg width={sm ? 12 : 13} height={sm ? 12 : 13} viewBox="0 0 20 20" aria-hidden="true"><g fill="var(--creme-50)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="10" cy="4.6" rx="2.6" ry="4.2" transform={'rotate(' + a + ' 10 10)'} />)}</g><circle cx="10" cy="10" r="2.4" fill="var(--natal-dourado-500)" /></svg> : v.icon ? <Icon name={v.icon} size={sm ? 12 : 13} strokeWidth={2.2} color={variant === 'natal' ? 'var(--natal-dourado-500)' : 'currentColor'} /> : null}
      {label}
    </span>
  );
}
