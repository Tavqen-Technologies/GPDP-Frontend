import type { LocalizedText } from './common.types';

export type HeroSlideActionType = 'route' | 'scroll' | 'authGuard';

export interface HeroSlide {
  id: string;
  badgeLabel?: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
  mobileImage?: string;
  alt: LocalizedText;
  ctaText: LocalizedText;
  ctaLink: string;
  actionType?: HeroSlideActionType;
  isActive: boolean;
  displayOrder: number;
}
