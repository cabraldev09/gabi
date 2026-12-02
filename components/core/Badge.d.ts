import * as React from 'react';

/**
 * Selo curto de status do produto.
 */
export interface BadgeProps {
  variant?: 'natal' | 'mais-pedido' | 'esgotado' | 'prazo';
  /** Usado em variant="prazo": "Encomenda até {date}" */
  date?: string;
  children?: React.ReactNode;
  size?: 'sm' | 'md';
}

export declare function Badge(props: BadgeProps): React.ReactElement;
