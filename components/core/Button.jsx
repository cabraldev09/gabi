import React from 'react';
import { Icon } from './Icon.jsx';

const SIZES = {
  sm: { height: 36, padding: '0 16px', fontSize: 14, icon: 16, gap: 6 },
  md: { height: 46, padding: '0 22px', fontSize: 15, icon: 18, gap: 8 },
  lg: { height: 54, padding: '0 30px', fontSize: 16, icon: 20, gap: 10 },
};

function palette(variant, hover, press) {
  switch (variant) {
    case 'secondary':
      return { background: hover ? 'var(--magenta-50)' : 'transparent', color: 'var(--magenta-500)', border: '1.5px solid var(--magenta-500)' };
    case 'whatsapp':
      return { background: press ? '#124F31' : hover ? 'var(--action-whatsapp-hover)' : 'var(--action-whatsapp)', color: 'var(--branco)', border: '1.5px solid transparent' };
    case 'ghost':
      return { background: hover ? 'var(--magenta-50)' : 'transparent', color: 'var(--magenta-500)', border: '1.5px solid transparent' };
    default:
      return { background: press ? 'var(--action-primary-press)' : hover ? 'var(--action-primary-hover)' : 'var(--action-primary)', color: 'var(--text-on-brand)', border: '1.5px solid transparent' };
  }
}

export function Button({ variant = 'primary', size = 'md', icon, iconRight, children, disabled = false, fullWidth = false, href, onClick, type = 'button', style = {} }) {
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const s = SIZES[size] || SIZES.md;
  const leading = icon || (variant === 'whatsapp' ? 'brand-whatsapp' : null);
  const p = disabled
    ? { background: 'var(--creme-200)', color: 'var(--text-muted)', border: '1.5px solid var(--creme-300)' }
    : palette(variant, hover, press);
  const Tag = href && !disabled ? 'a' : 'button';
  return React.createElement(Tag, {
    href: Tag === 'a' ? href : undefined,
    type: Tag === 'button' ? type : undefined,
    disabled: Tag === 'button' ? disabled : undefined,
    onClick: disabled ? undefined : onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => { setHover(false); setPress(false); },
    onMouseDown: () => setPress(true),
    onMouseUp: () => setPress(false),
    style: {
      display: fullWidth ? 'flex' : 'inline-flex', width: fullWidth ? '100%' : undefined,
      alignItems: 'center', justifyContent: 'center', gap: s.gap,
      height: s.height, padding: s.padding, borderRadius: 'var(--radius-pill)',
      fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: s.fontSize, letterSpacing: '.01em',
      textDecoration: 'none', whiteSpace: 'nowrap', boxSizing: 'border-box',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transform: press && !disabled ? 'scale(.98)' : 'none',
      transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)',
      ...p, ...style,
    },
  },
    leading ? React.createElement(Icon, { name: leading, size: s.icon }) : null,
    children,
    iconRight ? React.createElement(Icon, { name: iconRight, size: s.icon }) : null,
  );
}
