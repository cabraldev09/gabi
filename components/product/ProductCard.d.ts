import * as React from 'react';

/**
 * Card de produto com foto, nome, descrição, tamanhos/sabores, preço e "Adicionar".
 * @startingPoint section="Site" subtitle="Card de produto" viewport="700x560"
 */
export interface ProductCardProps {
  image?: string;
  name: string;
  description?: string;
  /** Primeiro item é o padrão. price em reais. */
  sizes?: Array<{ label: string; price: number; serves?: string }>;
  flavors?: string[];
  badges?: Array<{ variant: 'natal' | 'mais-pedido' | 'esgotado' | 'prazo'; date?: string; label?: string }>;
  soldOut?: boolean;
  onAdd?: (item: { name: string; size?: string; flavor?: string; price?: number }) => void;
  onOpen?: () => void;
}

export declare function ProductCard(props: ProductCardProps): React.ReactElement;
