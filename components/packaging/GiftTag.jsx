import React from 'react';
import { Logo } from '../brand/Logo.jsx';

// Desenhada em 200px de largura e escalada inteira, para o texto nunca sumir em tamanhos menores.
export function GiftTag({ to = '', from = '', message = 'Feito à mão, com carinho.', season = 'base', width = 200 }) {
  const natal = season === 'natal';
  const k = width / 200;
  const line = { flex: 1, minWidth: 0, borderBottom: '1px solid var(--marrom-300)', fontFamily: 'var(--font-script)', fontSize: 22, lineHeight: 1.1, color: 'var(--magenta-500)', minHeight: 24, paddingLeft: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
  const lbl = { fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 11, letterSpacing: '.18em', color: 'var(--text-gold)' };
  return (
    <div style={{ width, height: width * 1.6, position: 'relative', flex: 'none' }}>
      <div style={{ width: 200, height: 320, transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, boxSizing: 'border-box', background: natal ? 'var(--natal-pinho-500)' : 'var(--magenta-500)', clipPath: 'polygon(22% 0, 78% 0, 100% 12%, 100% 100%, 0 100%, 0 12%)', padding: 8 }}>
        <div style={{ height: '100%', boxSizing: 'border-box', background: 'var(--creme-50)', clipPath: 'polygon(21% 0, 79% 0, 100% 11.5%, 100% 100%, 0 100%, 0 11.5%)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 14px 14px', gap: 9 }}>
          <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 999, border: `2px solid ${natal ? 'var(--natal-dourado-500)' : 'var(--dourado-500)'}`, background: 'var(--creme-200)', flex: 'none' }}></span>
          <Logo variant="simbolo" height={34} style={{ marginTop: 4 }} />
          {message ? <p style={{ margin: 0, textAlign: 'center', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 16, lineHeight: 1.3, color: 'var(--marrom-900)', overflowWrap: 'anywhere' }}>{message}</p> : null}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}><span style={lbl}>PARA</span><span style={line}>{to}</span></div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}><span style={lbl}>DE</span><span style={line}>{from}</span></div>
          </div>
          <span style={{ fontFamily: 'var(--font-script)', fontSize: 17, lineHeight: 1.2, whiteSpace: 'nowrap', flex: 'none', color: natal ? 'var(--natal-pinho-500)' : 'var(--magenta-500)' }}>Flor de Tangerina</span>
        </div>
      </div>
    </div>
  );
}
