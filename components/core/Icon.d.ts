import * as React from 'react';

/**
 * Ícone de traço (Lucide 1.75) ou de marca (WhatsApp/Instagram).
 */
export interface IconProps {
  /** Lucide: shopping-bag, map-pin, truck, clock, phone, calendar, gift, plus, minus, x, menu, chevron-right, chevron-left, check, heart, search, store, package, star, arrow-right, trash-2, user, mail, info. Marcas: brand-whatsapp, brand-instagram */
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  title?: string;
  style?: React.CSSProperties;
}

export declare function Icon(props: IconProps): React.ReactElement;
