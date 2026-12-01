import React from 'react';
import { Logo } from '../brand/Logo.jsx';
import { Icon } from '../core/Icon.jsx';
import { PaymentBrands } from '../core/PaymentBrands.jsx';

// selo claro (marca com fundo branco), para ficar legível em cima do magenta do rodapé
const chip = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: '#fff', padding: 3, boxSizing: 'border-box' };

const heading = { fontFamily: 'var(--font-serif)', fontSize: 13, fontWeight: 700, letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', margin: '0 0 14px', color: 'var(--creme-100)' };
const row = { display: 'flex', alignItems: 'flex-start', gap: 10, fontFamily: 'var(--font-sans)', fontSize: 15, lineHeight: 1.5, color: '#fff', textDecoration: 'none' };

export function Footer({
  whatsapp = '(69) 99999-0000',
  instagram = '@flordetangerina',
  pickup = 'Retirada no ateliê · Total Ville 2',
  deliveryArea = 'Entrega em toda Porto Velho',
  hours = 'Encomendas com 48 h de antecedência · ter a sáb, 9h às 18h',
  links = [],
}) {
  return (
    <footer style={{ background: 'var(--magenta-500)', color: '#fff' }}>
      <div style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '56px var(--gutter) 28px', boxSizing: 'border-box' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Logo variant="logotipo-2linhas" tone="branco" height={78} />
            <p style={{ margin: 0, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 19, color: 'var(--creme-100)' }}>feito à mão pra sua mesa</p>
          </div>
          <div>
            <h4 style={heading}>Contato</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {whatsapp ? <a href="#" style={row}><Icon name="brand-whatsapp" size={18} />WhatsApp {whatsapp}</a> : null}
              {instagram ? <a href="#" style={row}><Icon name="brand-instagram" size={18} />{instagram}</a> : null}
              <span style={row}><Icon name="clock" size={18} />{hours}</span>
            </div>
          </div>
          <div>
            <h4 style={heading}>Entrega e retirada</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={row}><Icon name="truck" size={18} style={{ marginTop: 2 }} />{deliveryArea}{deliveryArea && /iFood/i.test(deliveryArea) ? <span style={{ ...chip, marginLeft: 2 }}><PaymentBrands marks={['ifood']} size={16} /></span> : null}</span>
              <span style={row}><Icon name="map-pin" size={18} style={{ marginTop: 2 }} />{pickup}</span>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--creme-100)' }}>Pagamento seguro:</span>
          <span style={{ ...chip, width: 'auto', padding: '4px 8px', gap: 8, display: 'inline-flex' }}><PaymentBrands marks={['pix', 'visa', 'mastercard', 'elo']} size={17} gap={8} /></span>
        </div>
        {links.length ? (
          <nav style={{ marginTop: 36, display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            {links.map((l) => <a key={l.label} href="#" onClick={(e) => { e.preventDefault(); l.onClick && l.onClick(); }} style={{ color: '#fff', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14, textDecoration: 'underline', textUnderlineOffset: 4, minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>{l.label}</a>)}
          </nav>
        ) : null}
        <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,.28)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--creme-100)' }}>
          <span>© 2026 Flor de Tangerina — Confeitaria Artesanal</span>
          <span>Porto Velho · Rondônia</span>
        </div>
      </div>
    </footer>
  );
}
