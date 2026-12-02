import * as React from 'react';

/**
 * Cabeçalho fixo do site com logotipo, menu, sacola e botão "Encomendar".
 * @startingPoint section="Site" subtitle="Cabeçalho com Encomendar" viewport="1200x140"
 */
export interface HeaderProps {
  nav?: string[];
  /** Subcategorias por categoria: abrem num menu suspenso (computador) e embaixo da categoria (celular). */
  sub?: Record<string, string[]>;
  /** Subcategoria ativa (marca no menu). */
  activeSub?: string;
  active?: string;
  onNavigate?: (item: string, sub?: string) => void;
  cartCount?: number;
  /** Total formatado (ex.: 'R$ 139,00') — vira pílula ao lado da sacola */
  cartTotal?: string;
  onCart?: () => void;
  onOrder?: () => void;
  onLogo?: () => void;
  /** Mostra o ícone "Meus pedidos" */
  onAccount?: () => void;
  /** Item do menu com destaque animado (padrão: 'Especial de Natal') */
  highlight?: string;
  /** Faixa de aviso acima do header (usa a cor de campanha; vira verde no Natal) */
  announcement?: string;
  /** Elemento opcional à direita do aviso (ex.: link ou chip) */
  announcementAction?: React.ReactNode;
}

export declare function Header(props: HeaderProps): React.ReactElement;
