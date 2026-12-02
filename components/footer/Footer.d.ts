import * as React from 'react';

/**
 * Rodapé magenta com contato, Instagram e área de entrega.
 * @startingPoint section="Site" subtitle="Rodapé com contato e entrega" viewport="1200x320"
 */
export interface FooterProps {
  /** null esconde a linha */
  whatsapp?: string | null;
  /** null esconde a linha */
  instagram?: string | null;
  pickup?: string;
  deliveryArea?: string;
  hours?: string;
  /** Links de rodapé (Meus pedidos, Como pedir, Trocas…) */
  links?: Array<{ label: string; onClick?: () => void }>;
}

export declare function Footer(props: FooterProps): React.ReactElement;
