import * as React from 'react';

/**
 * Botão em pílula — primário magenta, contorno, WhatsApp e ghost.
 * @startingPoint section="Componentes" subtitle="Botões primário, contorno e WhatsApp" viewport="700x260"
 */
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'whatsapp' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  /** Nome de ícone (ver Icon). WhatsApp já vem com o ícone da marca. */
  icon?: string;
  iconRight?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  fullWidth?: boolean;
  href?: string;
  onClick?: (e: any) => void;
  type?: 'button' | 'submit';
  style?: React.CSSProperties;
}

export declare function Button(props: ButtonProps): React.ReactElement;
