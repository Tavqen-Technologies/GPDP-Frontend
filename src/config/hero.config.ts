/**
 * Centralized Hero Image Size, Position & Spacing Configuration for GPDP Citizen Pages.
 *
 * Content width and horizontal padding across all citizen pages are controlled by
 * `src/components/common/responsive-container/ResponsiveContainer.tsx`
 * (`maxW: 1920px`, `px: { base: '16px', md: '24px', lg: '32px', xl: '48px', '2xl': '64px' }`).
 *
 * Adjust `CITIZEN_HERO_IMAGE_CONFIG` and `CITIZEN_HERO_SPACING_CONFIG` here to
 * update hero image width, height, aspect ratio, vertical offset, and vertical spacing
 * consistently across:
 *   - /            (Home Page via HeroCarousel)
 *   - /services    (AllCitizenServicesView)
 *   - /notices     (NoticeListView)
 *   - /gram-sabha  (GramSabhaListView)
 *   - /schemes     (SchemeListView)
 *   - /members     (MembersDirectoryView)
 */

export interface HeroResponsiveSize {
  base?: string;
  sm?: string;
  md?: string;
  lg?: string;
  xl?: string;
}

export interface HeroResponsiveSpacing {
  base?: number | string;
  md?: number | string;
  lg?: number | string;
}

export interface CitizenHeroImageConfig {
  /** Image element width across breakpoints */
  width: HeroResponsiveSize | string;
  /** Maximum width of the right-side hero image container */
  maxWidth: HeroResponsiveSize | string;
  /** Explicit image height across breakpoints (or 'auto' for poster aspect ratio) */
  height: HeroResponsiveSize | string;
  /** Proportional aspect ratio */
  aspectRatio?: HeroResponsiveSize | string;
  /** Responsive vertical offset moving the right-side hero image downward */
  imageOffsetY: HeroResponsiveSize | string;
  /** Rounded corner radius of the hero image frame (0px for unified hero) */
  borderRadius: string;
  /** CSS object-fit strategy ('cover' for photos, 'contain' for text banners) */
  objectFit: 'cover' | 'contain';
  /** CSS object-position focal anchor */
  objectPosition: string;
  /** Background color behind letterboxed images ('transparent' to avoid white boxes) */
  frameBg: string;
  /** Balanced two-column grid template for hero text (left) & image (right) */
  gridTemplateColumns: {
    base: string;
    lg: string;
  };
}

export interface CitizenHeroSpacingConfig {
  /** Top padding inside the hero section */
  paddingTop: HeroResponsiveSpacing;
  /** Bottom padding inside the hero section */
  paddingBottom: HeroResponsiveSpacing;
  /** Gap between left text column and right image column */
  columnGap: HeroResponsiveSpacing;
}

export const CITIZEN_HERO_SPACING_CONFIG: CitizenHeroSpacingConfig = {
  paddingTop: { base: 5, md: 6, lg: 7 },
  paddingBottom: { base: 4, md: 6, lg: 7 },
  columnGap: { base: 5, lg: 8 },
};

export const CITIZEN_HERO_IMAGE_CONFIG: CitizenHeroImageConfig = {
  width: '100%',
  maxWidth: '100%',
  height: {
    base: '220px',
    sm: '260px',
    md: '290px',
    lg: '340px',
  },
  aspectRatio: {
    base: '16 / 10',
    lg: 'auto',
  },
  imageOffsetY: {
    base: '0px',
    md: '10px',
    lg: '20px',
  },
  borderRadius: '0px',
  objectFit: 'cover',
  objectPosition: 'center top',
  frameBg: 'transparent',
  gridTemplateColumns: {
    base: '1fr',
    lg: 'minmax(0, 1.05fr) minmax(0, 1fr)',
  },
};
