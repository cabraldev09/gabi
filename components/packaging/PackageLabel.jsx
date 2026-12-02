import React from 'react';
import { Logo } from '../brand/Logo.jsx';

const small = { fontFamily: 'var(--font-sans)', fontSize: 11, lineHeight: 1.45, color: 'var(--marrom-900)' };

export function PackageLabel({ product = 'Bolo de Tangerina', flavor, weight, madeOn = '__/__', bestBefore = '__/__', ingredients, season = 'base', width = 280 }) {
  const natal = season === 'natal';
  const frame = natal ? 'var(--natal-pinho-500)' : 'var(--magenta-500)';
  return (
    <div style={{ width, minHeight: Math.round(width * 9 / 7), display: 'flex', boxSizing: 'border-box', padding: 12, borderRadius: '999px 999px 18px 18px', background: natal ? 'repeating-linear-gradient(0deg,rgba(47,90,58,.16) 0 12px,transparent 12px 24px),repeating-linear-gradient(90deg,rgba(47,90,58,.16) 0 12px,transparent 12px 24px),var(--creme-50)' : 'repeating-linear-gradient(0deg,rgba(194,24,91,.15) 0 12px,transparent 12px 24px),repeating-linear-gradient(90deg,rgba(194,24,91,.15) 0 12px,transparent 12px 24px),var(--creme-50)', border: `1.5px solid ${frame}` }}>
      <div style={{ flex: 1, boxSizing: 'border-box', borderRadius: '999px 999px 10px 10px', background: 'var(--creme-50)', border: `1px solid ${natal ? 'var(--natal-dourado-500)' : 'var(--dourado-500)'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '34px 18px 16px', textAlign: 'center' }}>
        <Logo variant="simbolo" height={30} />
        <Logo variant="logotipo-2linhas" height={Math.round(width * 0.25)} />
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 10.5, letterSpacing: '.22em', color: 'var(--text-gold)' }}>{natal ? 'EDIÇÃO DE NATAL 2026' : 'CONFEITARIA ARTESANAL'}</span>
        <div style={{ width: '60%', height: 1, background: 'var(--dourado-500)', margin: '2px 0' }}></div>
        <div>
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 20, lineHeight: 1.15, color: 'var(--marrom-900)' }}>{product}</div>
          {flavor ? <div style={{ ...small, fontSize: 12, marginTop: 3 }}>{flavor}{weight ? ` · ${weight}` : ''}</div> : null}
        </div>
        {ingredients ? <div style={{ ...small, fontSize: 9.5, color: 'var(--marrom-500)' }}>{ingredients}</div> : null}
        <div style={{ ...small, fontSize: 10.5, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 10, rowGap: 2, marginTop: 'auto', paddingTop: 6, borderTop: '1px dashed var(--marrom-300)', width: '100%' }}>
          <span style={{ whiteSpace: 'nowrap' }}>Feito em <b>{madeOn}</b></span><span style={{ whiteSpace: 'nowrap' }}>Consumir até <b>{bestBefore}</b></span>
        </div>
      </div>
    </div>
  );
}
