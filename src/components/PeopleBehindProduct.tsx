"use client";

import { useState } from "react";
import { CheckCircle2, Code2, Compass, ShieldCheck, Sliders } from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

interface DisciplineLead {
  id: string;
  index: string;
  icon: typeof Compass;
  roleEn: string;
  roleAr: string;
  focusEn: string;
  focusAr: string;
  quoteEn: string;
  quoteAr: string;
  checksEn: string[];
  checksAr: string[];
}

const DISCIPLINES: DisciplineLead[] = [
  {
    id: "design",
    index: "01/",
    icon: Compass,
    roleEn: "Design Direction & UX Architecture",
    roleAr: "الإخراج الإبداعي وتجربة المستخدم",
    focusEn: "Every spacing ratio, Arabic/English typographic pair, and conversion hierarchy is deliberate.",
    focusAr: "كل مسافة بصرية، وتناغم خط عربي/إنجليزي، وترتيب تحويل في الصفحة يُبنى بقرار مدروس.",
    quoteEn:
      "We reject generic layouts. Before a single line of code is written, we map how your highest-value customer thinks, scans, and decides to trust your brand.",
    quoteAr:
      "نرفض القوالب المتكررة؛ قبل كتابة سطر كود واحد نرسم كيف يفكر عميلك الأهم وكيف يقرر الثقة بعلامتك.",
    checksEn: ["Custom design system & component tokens", "Native RTL Arabic & LTR English parity"],
    checksAr: ["نظام تصميم مخصص ومكونات قابلة للتوسع", "إتقان كامل للعربية RTL والإنجليزية LTR"],
  },
  {
    id: "engineering",
    index: "02/",
    icon: Code2,
    roleEn: "Systems & Full-Stack Engineering",
    roleAr: "هندسة الأنظمة والبرمجة المتكاملة",
    focusEn: "Zero-lag frontends connected cleanly to real-time databases, POS registers, and KNET/Apple Pay.",
    focusAr: "واجهات فائقة السرعة مرتبطة بقواعد البيانات اللحظية وأنظمة الكاشير وبوابات الدفع.",
    quoteEn:
      "Beauty without engineering discipline breaks under peak traffic. We architect modular systems that your business can expand for years without rebuilding.",
    quoteAr:
      "الجمال بدون انضباط هندسي ينهار عند أول ضغط؛ نبني أنظمة مرنة تكبر مع مشروعك لسنوات بدون إعادة بناء.",
    checksEn: ["Sub-second mobile load budgets", "Clean code ownership & Git release logs"],
    checksAr: ["أداء فائق السرعة على الهواتف", "ملكية كاملة للكود وسجل إصدارات موثق"],
  },
  {
    id: "interactive",
    index: "03/",
    icon: Sliders,
    roleEn: "Spatial 3D & Interactive Craft",
    roleAr: "التجارب التفاعلية والعناصر ثلاثية الأبعاد",
    focusEn: "Purposeful 3D and motion choreography that elevates product clarity without ever slowing mobile.",
    focusAr: "حركة مدروسة وعناصر ثلاثية الأبعاد ترفع وضوح المنتج وقيمته دون أي بطء على الموبايل.",
    quoteEn:
      "Motion is never decoration — it guides attention, confirms every action, and makes your digital flagship feel unmistakable.",
    quoteAr:
      "الحركة ليست للزينة — بل لتوجيه الانتباه وتأكيد كل تفاعل وإعطاء مشروعك حضوراً لا يُنسى.",
    checksEn: ["60 FPS GPU-budgeted motion", "Automatic reduced-motion & low-power fallbacks"],
    checksAr: ["حركة سلسة بسرعة 60 إطاراً في الثانية", "بدائل ذكية للأجهزة الضعيفة وتقليل الحركة"],
  },
  {
    id: "qa",
    index: "04/",
    icon: ShieldCheck,
    roleEn: "Quality, Security & Delivery Lead",
    roleAr: "إدارة الجودة والأمان والتسليم",
    focusEn: "Every release is stress-tested across PC, iPad, and Phone with isolated staging and audit trails.",
    focusAr: "كل إصدار يُختبر فعلياً على الكمبيوتر والآيباد والموبايل في بيئة اختبار منفصلة قبل الإطلاق.",
    quoteEn:
      "You always know exactly who is responsible for your timeline, your uptime, and your post-launch support right here in Kuwait.",
    quoteAr:
      "تعرف دائماً من هو الشخص المسؤول مباشرة عن جدولك الزمني وجودة التشغيل والدعم الفني هنا في الكويت.",
    checksEn: ["Dedicated Kuwait delivery accountability", "Role-based security & automated backups"],
    checksAr: ["مسؤولية مباشرة وتسليم منظم من فريقنا في الكويت", "حماية بالصلاحيات ونسخ احتياطي آلي"],
  },
];

export function PeopleBehindProduct() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";
  const [selectedId, setSelectedId] = useState<string>(DISCIPLINES[0].id);

  const active = DISCIPLINES.find((d) => d.id === selectedId) ?? DISCIPLINES[0];

  return (
    <section
      id="people"
      className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5FF]">
            06/ {isAr ? "الأشخاص خلف كل منتج" : "THE PEOPLE BEHIND THE PRODUCT"}
          </div>
          <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
            {isAr
              ? "فريق حقيقي يتحمّل مسؤولية جودة مشروعك"
              : "REAL SPECIALISTS ACCOUNTABLE FOR EVERY RELEASE."}
          </h2>
          <p className="text-sm text-white/68 leading-relaxed">
            {isAr
              ? "خلف كل واجهة ونظام يعمل فريق متعدد التخصصات في الكويت يجمع بين التصميم والهندسة وضمان الجودة — من أول اجتماع حتى ما بعد الإطلاق."
              : "Behind every flagship experience sits a dedicated studio team in Kuwait — designers, systems engineers, and delivery leads you speak with directly from brief to launch."}
          </p>
        </div>
        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-white/50">
          Q8 TECH LABS · KUWAIT STUDIO
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {DISCIPLINES.map((item) => {
          const Icon = item.icon;
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setSelectedId(item.id)}
              onClick={() => setSelectedId(item.id)}
              className={`text-start rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all duration-300 cursor-pointer ${
                isSelected
                  ? "obs-card-active text-white"
                  : "obs-glass-card text-white hover:border-[#00E5FF]/45"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono-tech text-[11px] tracking-[0.18em] ${
                      isSelected ? "text-white/90" : "text-[#00E5FF]"
                    }`}
                  >
                    {item.index}
                  </span>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
                      isSelected
                        ? "border-white/35 bg-white/15 text-white"
                        : "border-[#00E5FF]/30 bg-[#2563EB]/12 text-[#00E5FF]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-sm sm:text-base uppercase leading-snug text-white">
                    {isAr ? item.roleAr : item.roleEn}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? "text-white/88" : "text-white/68"
                    }`}
                  >
                    {isAr ? item.focusAr : item.focusEn}
                  </p>
                </div>
              </div>

              <div
                className={`pt-4 border-t space-y-1.5 ${
                  isSelected ? "border-white/20" : "border-white/10"
                }`}
              >
                {(isAr ? item.checksAr : item.checksEn).map((chk) => (
                  <div
                    key={chk}
                    className={`flex items-start gap-2 text-[11px] ${
                      isSelected ? "text-white/90" : "text-white/65"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                        isSelected ? "text-white" : "text-[#00E5FF]"
                      }`}
                    />
                    <span>{chk}</span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Studio Perspective Quote Strip */}
      <div className="mt-6 obs-glass-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#00E5FF]/20">
        <div className="space-y-2 max-w-3xl">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
            {active.index} {isAr ? active.roleAr : active.roleEn}
          </div>
          <p className="text-sm sm:text-base text-white/88 leading-relaxed">
            “{isAr ? active.quoteAr : active.quoteEn}”
          </p>
        </div>
        <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45 shrink-0">
          KUWAIT CITY · DIRECT STUDIO ACCOUNTABILITY
        </div>
      </div>
    </section>
  );
}
