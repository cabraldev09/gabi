import React from 'react';

// Logos oficiais (arquivos originais das marcas em /assets/brands, sem redesenho). `tone`: 'color' p/ fundo claro, 'white' p/ fundo escuro.
// `scale` equilibra o peso visual entre logos de proporções diferentes.
const BRANDS = {
  pix: { label: 'Pix', scale: 1 },
  visa: { label: 'Visa', scale: 0.7 },
  mastercard: { label: 'Mastercard', scale: 1 },
  elo: { label: 'Elo', scale: 0.72 },
  ifood: { label: 'iFood', scale: 1, white: true },
  efi: { label: 'Efí Bank', scale: 1, color: true },
};

export function PaymentBrands({ marks = ['pix', 'visa', 'mastercard', 'elo'], tone = 'color', height = 24, gap = 18, label = 'Formas de pagamento aceitas' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap }} role="list" aria-label={label}>
      {marks.map((name) => {
        const b = BRANDS[name];
        if (!b) return null;
        const t = b.white ? 'white' : b.color ? 'color' : tone;
        const h = Math.round(height * b.scale);
        return (
          <span key={name} role="listitem" style={{ display: 'inline-flex', alignItems: 'center', height }}>
            <img src={'/assets/brands/' + name + '-' + t + '.svg'} alt={b.label} height={h} style={{ height: h, width: 'auto', display: 'block' }} loading="lazy" decoding="async" />
          </span>
        );
      })}
    </div>
  );
}
