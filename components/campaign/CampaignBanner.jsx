import React from 'react';
import { Button } from '../core/Button.jsx';
import { Badge } from '../core/Badge.jsx';
import { Logo } from '../brand/Logo.jsx';
import { ProductPhoto } from '../product/ProductCard.jsx';

export function CampaignBanner({ season = 'base', eyebrow, title, script, text, cta = 'Encomendar agora', ctaSecondary, deadline, image, onCta, onCtaSecondary }) {
  const natal = season === 'natal';
  const fg = natal ? 'var(--creme-50)' : 'var(--text-strong)';
  return (
    <section style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: natal ? 'var(--natal-pinho-500)' : 'var(--surface-brand-soft)', border: natal ? '1px solid var(--natal-pinho-700)' : '1px solid var(--magenta-100)' }}>
      {natal ? <div aria-hidden="true" style={{ position: 'absolute', inset: 10, border: '1px solid var(--natal-dourado-500)', borderRadius: 16, pointerEvents: 'none' }}></div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', alignItems: 'center', gap: 32, padding: '44px 48px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start', position: 'relative' }}>
          {eyebrow ? <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 13, letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', color: natal ? 'var(--natal-dourado-500)' : 'var(--text-gold)' }}>{eyebrow}</span> : null}
          <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, lineHeight: 1.05, color: fg, textWrap: 'balance' }}>
            {title}
            {script ? <span style={{ display: 'block', fontFamily: 'var(--font-script)', fontWeight: 400, fontSize: 56, lineHeight: 1.1, color: natal ? 'var(--natal-dourado-500)' : 'var(--magenta-500)', marginTop: 4 }}>{script}</span> : null}
          </h2>
          {text ? <p style={{ margin: 0, maxWidth: 440, fontFamily: 'var(--font-sans)', fontSize: 17, lineHeight: 1.6, color: natal ? 'var(--creme-100)' : 'var(--text-body)', textWrap: 'pretty' }}>{text}</p> : null}
          {deadline ? (natal
            ? <span style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: 'var(--creme-50)', borderBottom: '1px solid var(--natal-dourado-500)', paddingBottom: 2 }}>Encomendas até {deadline}</span>
            : <Badge variant="prazo" date={deadline} />) : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
            <Button size="lg" onClick={onCta}>{cta}</Button>
            {ctaSecondary ? <Button size="lg" variant="whatsapp" onClick={onCtaSecondary}>{ctaSecondary}</Button> : null}
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <ProductPhoto src={image} ratio="5 / 4" radius="var(--radius-arch)" label="foto da campanha" />
          {natal ? <div style={{ position: 'absolute', left: -18, bottom: -18, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.25))' }}><Logo variant="selo-natal" height={112} /></div> : null}
        </div>
      </div>
    </section>
  );
}
