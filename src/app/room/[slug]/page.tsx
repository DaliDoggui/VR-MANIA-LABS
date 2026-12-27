"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  MessageSquarePlus,
  Send,
  Share2,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";
import {
  VisualConceptViewer,
  type ConceptDevice,
} from "@/components/VisualConceptViewer";
import type {
  CreativeDirectionId,
  ProjectRoomRecord,
} from "@/lib/room-store";

const STAGES = [
  { id: "brief", en: "Business Brief", ar: "ملخص المشروع" },
  { id: "concepts", en: "Initial Design Concepts", ar: "التصورات الأولية" },
  { id: "direction", en: "Selected Creative Direction", ar: "الاتجاه الإبداعي المختار" },
  { id: "consult", en: "Technical Consultation", ar: "الاستشارة التقنية" },
  { id: "proposal", en: "Development Proposal", ar: "عرض التنفيذ النهائي" },
] as const;

const DIRECTIONS: {
  id: CreativeDirectionId;
  en: string;
  ar: string;
  noteEn: string;
  noteAr: string;
}[] = [
  {
    id: "premium-sophisticated",
    en: "Premium & Sophisticated",
    ar: "فاخر وراقٍ",
    noteEn: "Editorial stillness, refined contrast, deliberate pacing",
    noteAr: "هدوء بصري، تباين راقٍ، وإيقاع عرض مدروس",
  },
  {
    id: "modern-minimal",
    en: "Modern & Minimal",
    ar: "عصري وبسيط",
    noteEn: "Architectural clarity, fast comprehension, zero clutter",
    noteAr: "وضوح معماري، سرعة وصول، وتجربة بلا تعقيد",
  },
  {
    id: "bold-unconventional",
    en: "Bold & Unconventional",
    ar: "جريء ومختلف",
    noteEn: "Memorable graphic authority built to stand apart",
    noteAr: "شخصية بصرية قوية ومختلفة عن المنافسين",
  },
  {
    id: "immersive-cinematic",
    en: "Immersive & Cinematic",
    ar: "سينمائي وتفاعلي",
    noteEn: "Spatial depth, choreographed scroll, brand theater",
    noteAr: "عمق بصري وحركة سينمائية ترفع قيمة البراند",
  },
];

export default function PrivateProjectRoomPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "alia-restaurant";
  const { locale, currency } = usePlatform();
  const isAr = locale === "ar";

  const [room, setRoom] = useState<ProjectRoomRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState<ConceptDevice>("pc");
  const [copied, setCopied] = useState(false);
  const [noteAuthor, setNoteAuthor] = useState("");
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/rooms/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setRoom(data?.room ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // noop
    }
  };

  const handleUpdateDirection = async (creativeDirection: CreativeDirectionId) => {
    if (!room) return;
    setRoom({ ...room, creativeDirection });
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(room.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creativeDirection }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.room) setRoom(data.room);
      }
    } catch {
      // keep optimistic
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !noteText.trim() || savingNote) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(room.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteAuthor: noteAuthor.trim() || (isAr ? "شريك المشروع" : "Client Partner"),
          noteText: noteText.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.room) setRoom(data.room);
        setNoteText("");
      }
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-24 text-center">
        <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#00E5FF]">
          {isAr ? "جارٍ فتح غرفة المشروع الخاصة..." : "OPENING PRIVATE PROJECT ROOM..."}
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center space-y-5">
        <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#00E5FF]">
          PRIVATE PROJECT ROOM
        </div>
        <h1 className="font-display text-2xl sm:text-3xl uppercase text-white">
          {isAr ? "غرفة المشروع غير موجودة" : "THIS PROJECT ROOM WAS NOT FOUND"}
        </h1>
        <p className="text-sm text-white/65">
          {isAr
            ? "يمكنك إنشاء تصور خاص لمشروعك وفتح غرفة جديدة في لحظات."
            : "Create a visual concept in our Private Concept Studio or view our flagship Alia Restaurant room."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/builder" className="obs-btn-primary px-6 py-3 text-sm">
            {isAr ? "افتح استوديو التصور" : "Open Concept Studio"}
          </Link>
          <Link href="/room/alia-restaurant" className="obs-btn-secondary px-6 py-3 text-sm">
            {isAr ? "استعرض نموذج Alia Restaurant" : "View Alia Restaurant Room"}
          </Link>
        </div>
      </div>
    );
  }

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://q8techlabs.com/room/${room.slug}`;
  const waHref = `https://wa.me/96500000000?text=${encodeURIComponent(
    `Hello Q8 Tech Labs — I would like to schedule our Design Consultation for "${room.brandName}". Private Project Room: ${shareUrl}`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10">
      {/* Top Breadcrumb & Private Room Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/builder"
              className="inline-flex items-center gap-1.5 text-xs text-white/65 hover:text-[#00E5FF] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isAr ? "العودة لاستوديو التصور" : "Back to Concept Studio"}</span>
            </Link>
            <span className="text-white/25">/</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/40 bg-[#2563EB]/12 px-3 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#93C5FD]">
              <Lock className="h-3 w-3 text-[#00E5FF]" />
              {isAr ? "غرفة مشروع خاصة" : "YOUR PRIVATE PROJECT ROOM"}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl uppercase text-white">
            {room.brandName}
          </h1>
          <p className="max-w-2xl text-sm text-white/70 leading-relaxed">
            {room.businessBrief}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="obs-btn-secondary gap-2 px-5 py-3 text-xs cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#00E5FF]" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-[#00E5FF]" />
            )}
            <span>
              {copied
                ? isAr
                  ? "تم نسخ رابط الغرفة"
                  : "Room Link Copied"
                : isAr
                ? "مشاركة مع الشركاء"
                : "Share With Partners"}
            </span>
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="obs-btn-primary gap-2 px-6 py-3 text-xs"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {isAr ? "احجز جلسة الاستشارة التصميمية" : "Schedule Your Design Consultation"}
            </span>
          </a>
        </div>
      </div>

      {/* 5-Stage Project Lifecycle Rail */}
      <div className="obs-glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#00E5FF]">
            01/ {isAr ? "مسار المشروع من التصور حتى التسليم" : "PROJECT LIFECYCLE · CONCEPT TO DELIVERY"}
          </div>
          <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-white/55">
            {isAr ? "مرحلة التصور" : "CONCEPT STAGE"} · ROOM #{room.slug.toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {STAGES.map((st, idx) => {
            const done = idx < room.stageIndex;
            const current = idx === room.stageIndex;
            return (
              <div
                key={st.id}
                className={`rounded-2xl border px-3.5 py-3 transition ${
                  current
                    ? "obs-card-active border-[#93C5FD]/60 text-white"
                    : done
                    ? "border-[#00E5FF]/35 bg-[#2563EB]/10 text-white"
                    : "border-white/10 bg-[#080B16]/65 text-white/55"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono-tech text-[10px] tracking-[0.16em]">
                    0{idx + 1}/
                  </span>
                  {done || current ? (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${current ? "text-white" : "text-[#00E5FF]"}`}
                    />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                  )}
                </div>
                <div className="text-xs font-semibold leading-snug">
                  {isAr ? st.ar : st.en}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Workspace: Left Saved Visual Concept Stage / Right Direction + Estimate + Partner Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Visual Concept Preview */}
        <div className="lg:col-span-8 obs-glass-card rounded-3xl overflow-hidden border border-[#638AFF]/20">
          {room.previewHtml ? (
            <VisualConceptViewer
              html={room.previewHtml}
              brandName={room.brandName}
              version={1}
              device={device}
              onDeviceChange={setDevice}
              isAr={isAr}
            />
          ) : (
            <div className="p-12 text-center text-sm text-white/60">
              {isAr
                ? "لا توجد معاينة محفوظة بعد."
                : "No visual concept saved in this room yet."}
            </div>
          )}
        </div>

        {/* Right Side: Creative Direction Selector, Investment Scope & Partner Revision Notes */}
        <div className="lg:col-span-4 space-y-5">
          {/* Selected Creative Direction */}
          <div className="obs-glass-card rounded-3xl p-5 space-y-3.5">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#00E5FF]">
              02/ {isAr ? "الاتجاه الإبداعي المختار" : "SELECTED CREATIVE DIRECTION"}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DIRECTIONS.map((dir) => {
                const active = room.creativeDirection === dir.id;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => handleUpdateDirection(dir.id)}
                    className={`text-start rounded-2xl border px-3.5 py-2.5 transition cursor-pointer ${
                      active
                        ? "obs-card-active border-[#93C5FD]/60 text-white"
                        : "border-white/10 bg-[#080B16]/70 text-white/75 hover:border-[#00E5FF]/45"
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {isAr ? dir.ar : dir.en}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${active ? "text-white/85" : "text-white/50"}`}>
                      {isAr ? dir.noteAr : dir.noteEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scope & Transparent Estimate */}
          <div className="obs-glass-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#00E5FF]">
                03/ {isAr ? "النطاق والتقدير الأولي" : "INDICATIVE INVESTMENT"}
              </span>
              <span className="font-mono-tech text-[10.5px] text-white/55">
                {room.timelineWeeks}
              </span>
            </div>

            <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <span className="text-xs text-white/65">
                {isAr ? "التكلفة التقديرية للتأسيس" : "Estimated Build Range"}
              </span>
              <span className="font-display text-xl text-[#93C5FD]">
                {formatMoney(room.estimatedKwd, currency)}
              </span>
            </div>

            <ul className="space-y-2">
              {room.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2 text-xs text-white/78">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#00E5FF] shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Client & Partner Notes Board */}
          <div className="obs-glass-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#00E5FF]">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>{isAr ? "ملاحظات العميل والشركاء" : "CLIENT & PARTNER NOTES"}</span>
            </div>

            <div className="space-y-2.5 max-h-52 overflow-y-auto pe-1">
              {room.notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-white/10 bg-[#080B16]/75 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-semibold text-[#93C5FD]">{n.author}</span>
                    <span className="font-mono-tech text-white/40">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-white/78 leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNote} className="space-y-2.5">
              <input
                type="text"
                value={noteAuthor}
                onChange={(e) => setNoteAuthor(e.target.value)}
                placeholder={isAr ? "اسمك (اختياري)" : "Your name (optional)"}
                className="w-full rounded-xl border border-white/12 bg-[#05070E]/80 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#00E5FF]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={
                    isAr
                      ? "أضف ملاحظة أو تعديلاً لحفظه في الغرفة..."
                      : "Add feedback or revision notes for our team..."
                  }
                  className="flex-1 rounded-xl border border-white/12 bg-[#05070E]/80 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  disabled={savingNote || !noteText.trim()}
                  className="obs-btn-primary px-3.5 py-2 text-xs disabled:opacity-45 cursor-pointer"
                  aria-label="Save note"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-white/65 hover:border-[#00E5FF]/50 hover:text-white transition cursor-pointer"
            >
              <Copy className="h-3 w-3 text-[#00E5FF]" />
              <span>{copied ? "COPIED PRIVATE URL" : `COPY /room/${room.slug}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
