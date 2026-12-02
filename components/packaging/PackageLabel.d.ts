import * as React from 'react';

/**
 * Etiqueta de embalagem em arco com moldura vichy.
 * @startingPoint section="Embalagem" subtitle="Etiqueta de embalagem" viewport="700x420"
 */
export interface PackageLabelProps {
  product?: string;
  flavor?: string;
  weight?: string;
  madeOn?: string;
  bestBefore?: string;
  ingredients?: string;
  season?: 'base' | 'natal';
  width?: number;
}

export declare function PackageLabel(props: PackageLabelProps): React.ReactElement;
