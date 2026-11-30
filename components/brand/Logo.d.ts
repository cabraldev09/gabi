import * as React from 'react';

/**
 * Logotipo, símbolo e selos da Flor de Tangerina.
 * @startingPoint section="Brand" subtitle="Logotipo, símbolo e selos" viewport="700x320"
 */
export interface LogoProps {
  /** Peça do sistema de logo. "selo-floral" é a versão ilustrada de embalagem (só em cor). */
  variant?: 'logotipo' | 'logotipo-2linhas' | 'simbolo' | 'selo' | 'selo-natal' | 'selo-floral' | 'selo-mini' | 'simbolo-micro';
  /* simbolo-micro: desenho reforçado para 16–24px (favicon, avatar). selo-mini: selo sem texto para adesivos < 3 cm. */
  /** cor = positivo; magenta/marrom = uma cor; branco = negativo */
  tone?: 'cor' | 'magenta' | 'marrom' | 'branco';
  /** Altura em px (largura segue a proporção). Mínimos: logotipo 18px, 2 linhas 40px, símbolo 16px, selo 72px. */
  height?: number;
  title?: string;
  style?: React.CSSProperties;
}

export declare function Logo(props: LogoProps): React.ReactElement;
