import * as React from 'react';

/**
 * Banner de campanha sazonal (base ou Natal).
 * @startingPoint section="Site" subtitle="Banner de campanha" viewport="1200x460"
 */
export interface CampaignBannerProps {
  season?: 'base' | 'natal';
  eyebrow?: string;
  title: string;
  /** Segunda linha em script (≥ 48px) */
  script?: string;
  text?: string;
  cta?: string;
  ctaSecondary?: string;
  deadline?: string;
  image?: string;
  onCta?: () => void;
  onCtaSecondary?: () => void;
}

export declare function CampaignBanner(props: CampaignBannerProps): React.ReactElement;
