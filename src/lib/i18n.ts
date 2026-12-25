import type { Locale } from "@/types/platform";

export const UI_COPY = {
  brand: {
    name: "VR MANIA LABS",
    sub: { en: "DIGITAL CREATION ENGINE", ar: "محرك الابتكار الرقمي" },
  },
  nav: {
    solutions: { en: "Solutions", ar: "الحلول" },
    builder: { en: "Project Builder", ar: "مصمم المشروع" },
    demos: { en: "Live Demos", ar: "التجارب الحية" },
    tools: { en: "Smart Tools", ar: "الأدوات الذكية" },
    crm: { en: "CRM & Previews", ar: "الإدارة والمعاينات" },
    start: { en: "Build Project", ar: "ابدأ مشروعك" },
  },
  hero: {
    eyebrow: {
      en: "B2B INTERACTIVE DIGITAL ECOSYSTEMS · KUWAIT / UAE / GLOBAL",
      ar: "منصة الابتكار الرقمي للشركات · الكويت / الإمارات / العالم",
    },
    headline: {
      en: "What Are We Building Today?",
      ar: "ماذا سنبني معاً اليوم؟",
    },
    subheadline: {
      en: "Don't browse static agency slides. Configure your digital ecosystem, test live connected systems, and unlock transparent KWD & AED estimates in real time.",
      ar: "لا تتصفح مواقع تقليدية. صمّم تصور مشروعك الرقمي، جرّب الأنظمة الحية المترابطة، واعرف التكلفة التقديرية بالدينار الكويتي والدرهم الإماراتي فوراً.",
    },
    ctaPrimary: { en: "Build Your Project", ar: "صمّم مشروعك الآن" },
    ctaSecondary: { en: "Explore Our Solutions", ar: "استكشف الحلول" },
    ctaDemo: { en: "Try Live Demos", ar: "جرّب الأنظمة الحية" },
    promptTitle: { en: "WHAT ARE YOU LOOKING FOR?", ar: "عمّ تبحث لنشاطك التجاري؟" },
    promptPlaceholder: {
      en: "Describe your business & bottleneck...",
      ar: "اشرح نشاطك والتحدي الذي تواجهه...",
    },
  },
  sections: {
    serviceTitle: { en: "Select Your Capability", ar: "اختر نوع الحل الرقمي" },
    industryTitle: { en: "Adaptive Industry Intelligence", ar: "موقع يتكيّف مع نشاطك التجاري" },
    demoTitle: { en: "Live Experience Center", ar: "مركز التجارب الحية المترابطة" },
    pricingTitle: { en: "Interactive Pricing & Feature Marketplace", ar: "حاسبة الأسعار ومكتبة المميزات" },
    consultantTitle: { en: "AI Business Consultant", ar: "المستشار الذكي للأعمال" },
    toolsTitle: { en: "Smart Business Diagnostic & ROI Tools", ar: "أدوات فحص الموقع والعائد الاستثماري" },
    contactTitle: { en: "Ready to Launch Your Ecosystem?", ar: "جاهز لإطلاق منظومتك الرقمية؟" },
  },
} as const;

export function t(obj: { en: string; ar: string }, locale: Locale): string {
  return obj[locale];
}
