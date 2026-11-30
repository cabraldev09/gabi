import React from 'react';
import { Icon } from './Icon.jsx';

export function QuantityStepper({ value = 1, min = 1, max = 20, onChange }) {
  const btn = (dis) => ({ width: 36, height: 36, display: 'grid', placeItems: 'center', border: 'none', background: 'transparent', color: dis ? 'var(--marrom-300)' : 'var(--magenta-500)', cursor: dis ? 'default' : 'pointer', borderRadius: 'var(--radius-pill)' });
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-pill)', background: 'var(--surface-card)' }}>
      <button type="button" aria-label="Diminuir" style={btn(value <= min)} onClick={() => value > min && onChange && onChange(value - 1)}><Icon name="minus" size={16} strokeWidth={2.2} /></button>
      <span style={{ minWidth: 24, textAlign: 'center', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 15, color: 'var(--text-strong)' }}>{value}</span>
      <button type="button" aria-label="Aumentar" style={btn(value >= max)} onClick={() => value < max && onChange && onChange(value + 1)}><Icon name="plus" size={16} strokeWidth={2.2} /></button>
    </div>
  );
}
