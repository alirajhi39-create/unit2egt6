"use client";

import {
  calcPercent,
  calcStars,
  formatDateGregorianAr,
  formatDateHijriAr,
  getGradeLabel,
  GRADE_TITLE,
  HERO_TITLE_BADGE,
  LESSON_SHORT_TITLE,
  SUBJECT_TITLE,
  UNIT_LABEL,
} from "@/lib/lesson-data";

export function MosqueHeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 560"
      className={className}
      role="img"
      aria-label="رسم توضيحي لحصن الدرعية الطيني ونخيل وادي حنيفة وعلم المملكة العربية السعودية"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#ffedd5" />
        </linearGradient>
        <linearGradient id="h-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="h-mud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e7b477" />
          <stop offset="100%" stopColor="#b0773a" />
        </linearGradient>
        <linearGradient id="h-mud-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c98f4e" />
          <stop offset="100%" stopColor="#8a5a24" />
        </linearGradient>
        <linearGradient id="h-flag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>

      <rect width="800" height="560" rx="40" fill="url(#h-sky)" />

      <circle cx="640" cy="95" r="52" fill="#fde047" opacity="0.9" />
      <circle cx="640" cy="95" r="70" fill="#fde047" opacity="0.25" />

      <g fill="#ffffff" opacity="0.85">
        <ellipse cx="150" cy="80" rx="48" ry="16" />
        <ellipse cx="185" cy="72" rx="34" ry="18" />
        <ellipse cx="420" cy="60" rx="42" ry="14" />
      </g>

      {/* Falcon (الصقر) */}
      <g fill="#7c4a16">
        <path d="M250 120 q18 -22 36 0 q-9 -6 -18 -6 q-9 0 -18 6 Z" />
        <path d="M268 118 q6 10 0 22 q-6 -12 0 -22 Z" />
      </g>
      <g fill="#7c4a16" opacity="0.85">
        <path d="M560 150 q14 -17 28 0 q-7 -5 -14 -5 q-7 0 -14 5 Z" />
      </g>

      <path d="M0 330 Q200 290 400 320 T800 300 V560 H0 Z" fill="#f7d8a4" />
      <path d="M0 380 Q260 330 520 365 T800 350 V560 H0 Z" fill="url(#h-sand)" opacity="0.55" />

      <rect x="0" y="395" width="800" height="165" fill="#f0c98a" />
      <path d="M0 395 H800 V430 Q600 415 400 425 T0 420 Z" fill="#e8b978" />

      {/* At-Turaif Mud Fort (الدرعية الطينية) */}
      <g>
        <rect x="180" y="250" width="330" height="150" fill="url(#h-mud)" stroke="#8a5a24" strokeWidth="3" />
        {[190, 225, 260, 295, 330, 365, 400, 435, 470].map((x) => (
          <rect key={x} x={x} y="236" width="20" height="20" fill="url(#h-mud)" stroke="#8a5a24" strokeWidth="2.5" />
        ))}
        <rect x="315" y="170" width="66" height="230" fill="url(#h-mud-dark)" stroke="#8a5a24" strokeWidth="3" />
        <polygon points="315,170 381,170 348,128" fill="url(#h-mud-dark)" stroke="#8a5a24" strokeWidth="3" />
        <rect x="520" y="215" width="58" height="185" fill="url(#h-mud)" stroke="#8a5a24" strokeWidth="3" />
        <polygon points="520,215 578,215 549,180" fill="url(#h-mud-dark)" stroke="#8a5a24" strokeWidth="3" />
        {[210, 260, 415, 465].map((x) => (
          <polygon key={x} points={`${x},300 ${x + 22},300 ${x + 11},276`} fill="#4a2c12" />
        ))}
        <polygon points="338,220 358,220 348,196" fill="#3b2210" />
        <path d="M330 400 V340 A22 24 0 0 1 374 340 V400 Z" fill="#4a2c12" stroke="#2c190d" strokeWidth="2" />
      </g>

      {/* Saudi Flag */}
      <g>
        <line x1="348" y1="128" x2="348" y2="62" stroke="#6b4423" strokeWidth="5" />
        <rect x="348" y="62" width="92" height="46" rx="4" fill="url(#h-flag)" />
        <text x="394" y="84" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="Amiri, serif">
          لَا إِلَهَ إِلَّا اللَّهُ
        </text>
        <line x1="360" y1="96" x2="428" y2="96" stroke="#ffffff" strokeWidth="2.5" />
      </g>

      {/* Palms (نخيل وادي حنيفة) */}
      {[
        { x: 105, y: 380, s: 1 },
        { x: 640, y: 375, s: 1.1 },
        { x: 710, y: 388, s: 0.85 },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
          <path d="M0 0 Q6 -60 4 -110" stroke="#8a5a24" strokeWidth="9" fill="none" strokeLinecap="round" />
          {[-52, -26, 0, 26, 52].map((a) => (
            <path
              key={a}
              d={`M4 -110 Q ${a} -132 ${a * 1.7} -116`}
              stroke="#15803d"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
          ))}
          <circle cx="4" cy="-106" r="7" fill="#d97706" />
        </g>
      ))}

      {/* Camels silhouettes */}
      <g fill="#8a5a24" opacity="0.9">
        <path d="M90 470 q6 -14 16 -10 q4 -12 12 -2 q10 -4 12 8 q10 2 8 12 l-6 2 l-2 -8 q-4 6 -8 6 l-2 10 l-6 0 l2 -12 q-8 -2 -10 -10 q-8 4 -16 2 Z" />
        <path d="M600 478 q5 -11 13 -8 q3 -9 10 -2 q8 -3 10 7 q8 1 6 9 l-5 2 l-2 -7 q-3 5 -6 5 l-2 8 l-5 0 l2 -10 q-7 -2 -8 -8 q-6 3 -13 2 Z" />
      </g>

      {/* Timeline ribbon — نصوص موسّطة بالكامل داخل الشريط لتظهر بشكل صحيح في اتجاه RTL */}
      <rect x="150" y="466" width="500" height="70" rx="18" fill="#ffffff" stroke="#15803d" strokeWidth="3" />
      <text
        x="400"
        y="496"
        textAnchor="middle"
        fill="#14532d"
        fontSize="17"
        fontWeight="900"
        fontFamily="Cairo, sans-serif"
      >
        🏛️ الدرعية 850هـ — تأسيس الدولة الأولى 1139هـ
      </text>
      <text
        x="400"
        y="520"
        textAnchor="middle"
        fill="#b45309"
        fontSize="13"
        fontWeight="800"
        fontFamily="Cairo, sans-serif"
      >
        الدولة الثانية 1240هـ • دخول الرياض 1319هـ • توحيد المملكة 1351هـ
      </text>

      {[70, 140, 730, 690, 470].map((x, i) => (
        <path
          key={i}
          d={`M${x} ${45 + i * 22} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z`}
          fill="#d97706"
        >
          <animate
            attributeName="opacity"
            values="0.3;1;0.3"
            dur="2.6s"
            begin={`${i * 0.5}s`}
            repeatCount="indefinite"
          />
        </path>
      ))}
    </svg>
  );
}

export function MosqueCertificate({
  name,
  classroom,
  score,
  maxScore,
  date,
  schoolName,
  teacherName,
  subjectTitle = SUBJECT_TITLE,
  gradeTitle = GRADE_TITLE,
  unitLabel = UNIT_LABEL,
  lessonShortTitle = LESSON_SHORT_TITLE,
  heroBadge = HERO_TITLE_BADGE,
}: {
  name: string;
  classroom: string;
  score: number;
  maxScore: number;
  date: Date;
  schoolName: string;
  teacherName: string;
  subjectTitle?: string;
  gradeTitle?: string;
  unitLabel?: string;
  lessonShortTitle?: string;
  heroBadge?: string;
}) {
  const percent = calcPercent(score, maxScore);
  const stars = calcStars(score, maxScore);
  const hijri = formatDateHijriAr(date);
  const gregorian = formatDateGregorianAr(date);

  return (
    <div id="certificate-wrap" className="w-full">
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 8mm; }
          #certificate-wrap { width: 272mm !important; max-width: 272mm !important; margin: 0 auto !important; }
          #certificate { box-shadow: none !important; }
        }
      `}</style>

      <div
        id="certificate"
        dir="rtl"
        className="relative mx-auto aspect-[1.414/1] w-full overflow-hidden rounded-3xl border-8 border-[#b45309] bg-[#fffbf2] text-[#14532d] shadow-2xl"
        style={{
          printColorAdjust: "exact",
          WebkitPrintColorAdjust: "exact",
        }}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="history-cert-geo"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#15803d"
                strokeOpacity="0.2"
                strokeWidth="1.2"
              >
                <rect x="16" y="16" width="32" height="32" />
                <rect
                  x="16"
                  y="16"
                  width="32"
                  height="32"
                  transform="rotate(45 32 32)"
                />
                <circle cx="32" cy="32" r="6" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#history-cert-geo)" />
        </svg>

        <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-[#b45309]" />
        <div className="pointer-events-none absolute inset-5 rounded-xl border border-[#15803d]/40" />

        <div className="relative z-10 flex h-full flex-col items-center justify-between px-8 py-6 text-center sm:px-14 sm:py-10">
          <div>
            <p className="text-base font-black text-[#15803d] sm:text-xl">
              🏛️ {schoolName}
            </p>
            <p className="text-xs font-bold text-slate-500 sm:text-sm">
              {subjectTitle} • {gradeTitle} • {unitLabel}
            </p>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <h2 className="font-amiri text-3xl font-bold text-[#b45309] sm:text-5xl">
              شَهَادَةُ شُكْرٍ وَتَقْدِيرٍ
            </h2>
            <p className="text-sm font-bold text-[#14532d] sm:text-lg">
              تَفْخَرُ إِدَارَةُ المَدْرَسَةِ وَمُعَلِّمُ المَادَّةِ بِتَكْرِيمِ الطَّالِبِ:
            </p>
            <p className="mx-auto inline-block rounded-2xl border-2 border-[#b45309]/60 bg-white/90 px-8 py-2 font-amiri text-2xl font-bold text-[#14532d] shadow-sm sm:text-4xl">
              {name || "بطل الوحدة الثانية"}
            </p>
            <p className="text-xs font-extrabold text-slate-600 sm:text-base">
              الفصل: <span className="text-[#15803d]">{classroom}</span> • لإتقانه
              مراجعة {UNIT_LABEL}:{" "}
              <span className="font-black text-[#14532d]">
                «{lessonShortTitle}»
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full bg-[#e5f4ea] px-4 py-1.5 text-xs font-black text-[#14532d] sm:text-base">
              🏅 اللقب: {heroBadge}
            </span>
            <span className="rounded-full bg-[#fde8d0] px-4 py-1.5 text-xs font-black text-[#92600e] sm:text-base">
              📊 النتيجة: {score} / {maxScore} ({percent}% — {getGradeLabel(percent)})
            </span>
            <span className="text-lg sm:text-2xl">{"⭐".repeat(stars)}</span>
          </div>

          <div className="flex w-full items-end justify-between border-t border-[#b45309]/30 pt-3 text-xs font-bold text-slate-600 sm:text-sm">
            <div className="text-right">
              <p>📅 التاريخ الهجري: {hijri}</p>
              <p>🗓️ الموافق: {gregorian}</p>
            </div>
            <div className="text-left">
              <p className="font-black text-[#14532d]">إشراف المعلم</p>
              <p className="text-[#15803d]">{teacherName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
