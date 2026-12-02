import * as React from 'react';

/**
 * Escolha única em pílulas — tamanhos e sabores.
 */
export interface OptionChipsProps {
  label?: string;
  options: Array<string | { value: string; label: string; disabled?: boolean }>;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

export declare function OptionChips(props: OptionChipsProps): React.ReactElement;
