import * as React from 'react';

/**
 * Seletor de quantidade − n + para sacola e página de produto.
 */
export interface QuantityStepperProps {
  value?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
}

export declare function QuantityStepper(props: QuantityStepperProps): React.ReactElement;
