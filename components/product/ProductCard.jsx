import React from 'react';
import { Badge } from '../core/Badge.jsx';
import { Button } from '../core/Button.jsx';
import { OptionChips } from '../core/OptionChips.jsx';
import { Logo } from '../brand/Logo.jsx';

export const formatBRL = (n) => 'R$\u00a0' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function ProductPhoto({ src, alt = '', ratio = '4 / 3', radius = 'var(--radius-md)', label = 'foto do produto' }) {
  if (src) return <img src={src} alt={alt} style={{ display: 'block', width: '100%', aspectRatio: ratio, objectFit: 'cover', borderRadius: radius }} />;
  return (
    <div role="img" aria-label={alt || label} style={{ width: '100%', aspectRatio: ratio, borderRadius: radius, background: 'var(--creme-200)', backgroundImage: 'var(--texture-paper)', display: 'grid', placeItems: 'center', alignContent: 'center', gap: 8 }}>
      <Logo variant="simbolo" tone="marrom" height={34} style={{ opacity: .28 }} />
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
    </div>
  );
}

export function ProductCard({ image, name, description, sizes = [], flavors = [], badges = [], soldOut = false, onAdd, onOpen }) {
  const [size, setSize] = React.useState(sizes[0] && sizes[0].label);
  const [flavor, setFlavor] = React.useState(flavors[0]);
  const [hover, setHover] = React.useState(false);
  const current = sizes.find((s) => s.label === size) || sizes[0];
  const deadline = badges.find((b) => b.variant === 'prazo');
  const photoBadges = badges.filter((b) => b.variant !== 'prazo' && b.variant !== 'esgotado');
  const allBadges = soldOut ? [...photoBadges, { variant: 'esgotado' }] : photoBadges;
  return (
    <article onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 10, boxShadow: hover && !soldOut ? 'var(--shadow-md)' : 'var(--shadow-xs)', transform: hover && !soldOut ? 'translateY(-2px)' : 'none', transition: 'box-shadow var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out)', boxSizing: 'border-box', minWidth: 0 }}>
      <div style={{ position: 'relative', cursor: onOpen ? 'pointer' : 'default', filter: soldOut ? 'grayscale(.6)' : 'none', opacity: soldOut ? .75 : 1 }} onClick={onOpen}>
        <ProductPhoto src={image} alt={name} />
        {allBadges.length ? (
          <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {allBadges.map((b, i) => <Badge key={i} size="sm" variant={b.variant} date={b.date}>{b.label}</Badge>)}
          </div>
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 8px 8px', flex: 1 }}>
        <div>
          <h3 onClick={onOpen} style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 23, lineHeight: 1.15, color: 'var(--text-strong)', cursor: onOpen ? 'pointer' : 'default' }}>{name}</h3>
          {deadline && !soldOut ? <div style={{ marginTop: 8 }}><Badge size="sm" variant="prazo" date={deadline.date} /></div> : null}
          {description ? <p style={{ margin: '6px 0 0', fontFamily: 'var(--font-sans)', fontSize: 14, lineHeight: 1.5, color: 'var(--text-body)', textWrap: 'pretty' }}>{description}</p> : null}
        </div>
        {sizes.length > 1 ? <OptionChips label="Tamanho" options={sizes.map((s) => s.label)} value={size} onChange={setSize} disabled={soldOut} /> : null}
        {flavors.length > 1 ? <OptionChips label="Sabor" options={flavors} value={flavor} onChange={setFlavor} disabled={soldOut} /> : null}
        <div style={{ marginTop: 'auto', paddingTop: 4, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {current && current.serves ? <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-muted)' }}>{current.serves}</span> : null}
            <span style={{ whiteSpace: 'nowrap', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 20, color: soldOut ? 'var(--text-muted)' : 'var(--text-price)' }}>{current ? formatBRL(current.price) : ''}</span>
          </div>
          <Button size="sm" style={{ minHeight: 44 }} icon={soldOut ? null : 'plus'} disabled={soldOut} onClick={() => onAdd && onAdd({ name, size: current && current.label, flavor, price: current && current.price })}>{soldOut ? 'Esgotado' : 'Adicionar'}</Button>
        </div>
      </div>
    </article>
  );
}
