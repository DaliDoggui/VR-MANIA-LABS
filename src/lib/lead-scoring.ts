import type { LeadRecord, LeadScoreWeights, Locale } from "@/types/platform";

export const DEFAULT_SCORE_WEIGHTS: LeadScoreWeights = {
  need: 30,
  weakness: 25,
  fit: 20,
  size: 15,
  reachability: 10,
};

export function computeLeadScore(
  lead: LeadRecord,
  weights: LeadScoreWeights = DEFAULT_SCORE_WEIGHTS
): {
  total: number;
  tier: "Hot Lead" | "Warm Lead" | "Cold Lead" | "Low Priority";
} {
  const rawWeightSum =
    weights.need +
    weights.weakness +
    weights.fit +
    weights.size +
    weights.reachability;
  const scale = rawWeightSum > 0 ? 100 / rawWeightSum : 1;

  const weighted =
    ((lead.scores.need / 30) * weights.need +
      (lead.scores.weakness / 25) * weights.weakness +
      (lead.scores.fit / 20) * weights.fit +
      (lead.scores.size / 15) * weights.size +
      (lead.scores.reachability / 10) * weights.reachability) *
    scale;

  const total = Math.max(0, Math.min(100, Math.round(weighted)));
  const tier =
    total >= 80
      ? "Hot Lead"
      : total >= 60
      ? "Warm Lead"
      : total >= 40
      ? "Cold Lead"
      : "Low Priority";

  return { total, tier };
}

export function generateOutreachMessage(
  lead: LeadRecord,
  origin: string,
  locale: Locale
): string {
  const previewUrl = `${origin}/preview/${lead.slug}`;
  const mainOpp = lead.opportunities[0]?.[locale] ?? "";

  if (locale === "ar") {
    return [
      `مرحباً فريق ${lead.businessName}،`,
      ``,
      `أثناء مراجعتنا لحلول التحول الرقمي لقطاعكم في ${lead.city}، لاحظنا فرصة واضحة للتطوير: ${mainOpp}.`,
      ``,
      `أعددنا لكم تصوراً تفاعلياً تجريبياً مخصصاً باسم علامتكم التجارية لتجربة الحلول المقترحة ومقارنة المزايا والتكلفة التقديرية مباشرة:`,
      previewUrl,
      ``,
      `*(ملاحظة: هذا نموذج تصوري تجريبي غير رسمي ومغلق للفهرسة، أُعد خصيصاً لاطلاعكم. إذا لم يكن الوقت مناسباً، أخبرونا وسنوقف التواصل فوراً.)*`,
    ].join("\n");
  }

  return [
    `Hello ${lead.businessName} team,`,
    ``,
    `While reviewing digital growth opportunities in ${lead.city}, we spotted a high-impact upgrade for your operations: ${mainOpp}.`,
    ``,
    `We built a private interactive concept preview customized for ${lead.businessName} so you can test the experience, toggle features, and view transparent estimates:`,
    previewUrl,
    ``,
    `(Note: This is an unofficial conceptual prototype prepared solely for your internal review and is excluded from search indexing. Reply "stop" anytime to opt out.)`,
  ].join("\n");
}
