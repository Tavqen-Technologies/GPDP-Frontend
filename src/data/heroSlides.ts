import { ROUTES } from '@/config/routes.config';
import type { LocalizedText } from '@/types';
import type { HeroSlide } from '@/types/heroCarousel';

export interface HeroVillageContext {
  name: LocalizedText;
  district: LocalizedText;
}

/**
 * Representative homepage banner slides for the active Gram Panchayat.
 * Structured for future Panchayat admin management (create/edit/toggle/reorder).
 */
export function getHeroSlides(village: HeroVillageContext): HeroSlide[] {
  const slides: HeroSlide[] = [
    {
      id: 'slide-village-welcome',
      badgeLabel: {
        hi: `${village.name.hi} • ${village.district.hi}`,
        en: `${village.name.en} • ${village.district.en}`,
      },
      title: {
        hi: `${village.name.hi} में आपका स्वागत है`,
        en: `Welcome to ${village.name.en}`,
      },
      description: {
        hi: 'आपका गाँव। आपकी सेवाएं। एक मंच।',
        en: 'Your Village. Your Services. One Platform.',
      },
      image: '/images/carousel/village-welcome.webp',
      alt: {
        hi: `${village.name.hi} — ग्रामीण कृषि क्षेत्र, मकान, वृक्ष और स्वच्छ ग्राम सड़क का दृश्य`,
        en: `Representative view of a Madhya Pradesh village with green agricultural fields, rural houses, trees, and paved village road`,
      },
      ctaText: {
        hi: 'सेवाएं देखें',
        en: 'Explore Services',
      },
      ctaLink: '#citizen-services',
      actionType: 'scroll',
      isActive: true,
      displayOrder: 1,
    },
    {
      id: 'slide-government-schemes',
      badgeLabel: {
        hi: 'जन कल्याण एवं पात्रता जानकारी',
        en: 'Citizen Welfare & Benefits',
      },
      title: {
        hi: 'हर नागरिक के लिए सरकारी योजनाएं',
        en: 'Government Schemes for Every Citizen',
      },
      description: {
        hi: 'अपने और अपने परिवार के लिए उपलब्ध जनकल्याणकारी योजनाओं, पात्रता और लाभों की जानकारी प्राप्त करें।',
        en: 'Discover welfare schemes, eligibility and benefits available for you and your family.',
      },
      image: '/images/carousel/government-schemes.webp',
      alt: {
        hi: 'हरे-भरे खेतों के पास किसान एवं ग्रामीण परिवार',
        en: 'Representative photograph of rural farmers and families beside green agricultural fields',
      },
      ctaText: {
        hi: 'योजनाएं देखें',
        en: 'Explore Schemes',
      },
      ctaLink: ROUTES.CITIZEN.SCHEMES,
      actionType: 'route',
      isActive: true,
      displayOrder: 2,
    },
    {
      id: 'slide-development-works',
      badgeLabel: {
        hi: 'पारदर्शी निर्माण एवं प्रगति',
        en: 'Transparent Infrastructure',
      },
      title: {
        hi: 'सबके सहयोग से बेहतर गाँव का निर्माण',
        en: 'Building a Better Village Together',
      },
      description: {
        hi: 'गाँव में चल रहे विकास कार्यों और बुनियादी ढांचे की प्रगति की पारदर्शी जानकारी देखें।',
        en: 'Track ongoing development projects and village infrastructure improvements.',
      },
      image: '/images/carousel/development-works.webp',
      alt: {
        hi: 'ग्रामीण पक्की सड़क, सौर स्ट्रीट लाइट और पेयजल अवसंरचना विकास कार्य',
        en: 'Representative rural infrastructure development including paved village road, solar streetlights, and water supply facilities',
      },
      ctaText: {
        hi: 'विकास कार्य देखें',
        en: 'View Development Works',
      },
      ctaLink: ROUTES.CITIZEN.PROJECTS,
      actionType: 'route',
      isActive: true,
      displayOrder: 3,
    },
    {
      id: 'slide-gram-sabha',
      badgeLabel: {
        hi: 'सहभागी ग्राम लोकतंत्र',
        en: 'Participatory Local Governance',
      },
      title: {
        hi: 'आपकी आवाज़ महत्वपूर्ण है',
        en: 'Your Voice Matters',
      },
      description: {
        hi: 'ग्राम सभा बैठकों में भाग लें और गाँव के महत्वपूर्ण निर्णयों में अपना योगदान दें।',
        en: 'Participate in Gram Sabha meetings and contribute to important village decisions.',
      },
      image: '/images/carousel/gram-sabha.webp',
      alt: {
        hi: 'ग्राम सभा बैठक में चर्चा करते ग्रामीण नागरिक, महिलाएं और पंचायत प्रतिनिधि',
        en: 'Representative community Gram Sabha discussion attended by rural residents, women, senior citizens, and Panchayat representatives',
      },
      ctaText: {
        hi: 'ग्राम सभा देखें',
        en: 'View Gram Sabha',
      },
      ctaLink: ROUTES.CITIZEN.GRAM_SABHA,
      actionType: 'route',
      isActive: true,
      displayOrder: 4,
    },
    {
      id: 'slide-digital-services',
      badgeLabel: {
        hi: 'ई-पंचायत नागरिक सहायता',
        en: 'Online Citizen Facilitation',
      },
      title: {
        hi: 'डिजिटल सेवाएं अब आपकी उंगलियों पर',
        en: 'Digital Services at Your Fingertips',
      },
      description: {
        hi: 'ऑनलाइन शिकायत दर्ज करें, स्थिति ट्रैक करें और आवश्यक पंचायत सेवाओं का लाभ उठाएं।',
        en: 'Register complaints, track requests and access essential Panchayat services online.',
      },
      image: '/images/carousel/digital-services.webp',
      alt: {
        hi: 'स्मार्टफोन के माध्यम से डिजिटल पंचायत सेवाओं का उपयोग करते ग्रामीण नागरिक',
        en: 'Representative photograph of a rural resident accessing digital services on a smartphone',
      },
      ctaText: {
        hi: 'शिकायत दर्ज करें',
        en: 'Register Complaint',
      },
      ctaLink: ROUTES.CITIZEN.COMPLAINT_NEW,
      actionType: 'authGuard',
      isActive: true,
      displayOrder: 5,
    },
  ];

  return slides
    .filter((slide) => slide.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
