import * as React from 'react';

/**
 * Tag de presente "Para / De" com mensagem.
 */
export interface GiftTagProps {
  to?: string;
  from?: string;
  message?: string;
  season?: 'base' | 'natal';
  width?: number;
}

export declare function GiftTag(props: GiftTagProps): React.ReactElement;
