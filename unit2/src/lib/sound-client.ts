export interface SoundSlotDef {
  key: string;
  group: "effects" | "narration";
  label: string;
  hint: string;
}

export interface CustomSoundMeta {
  key: string;
  filename: string;
  mimeType: string;
  size: number;
  updatedAt: string;
}

export const SOUND_SLOTS: SoundSlotDef[] = [
  {
    key: "fx-correct",
    group: "effects",
    label: "صوت الإجابة الصحيحة",
    hint: "يُشغَّل عند كل إجابة صحيحة بدل النغمة الافتراضية",
  },
  {
    key: "fx-wrong",
    group: "effects",
    label: "صوت المحاولة الخاطئة",
    hint: "يُشغَّل عند الإجابة غير الصحيحة",
  },
  {
    key: "fx-complete",
    group: "effects",
    label: "صوت إتمام الدرس والشهادة",
    hint: "يُشغَّل عند إنهاء جميع الشرائح بنجاح",
  },
  {
    key: "fx-countdown",
    group: "effects",
    label: "موسيقى العد التنازلي للمسابقة",
    hint: "تعمل باستمرار أثناء عداد السؤال في مسابقة الأجهزة حتى كشف الإجابة",
  },
  {
    key: "fx-reveal",
    group: "effects",
    label: "صوت إظهار نتيجة السؤال",
    hint: "يُشغَّل لحظة كشف الإجابة الصحيحة ونتائج الطلاب في المسابقة",
  },
  {
    key: "tts-unit-intro",
    group: "narration",
    label: "افتتاح الوحدة الثانية (الشريحة ١)",
    hint: "أهداف الوحدة: الدولة السعودية الأولى",
  },
  {
    key: "tts-peninsula-conditions",
    group: "narration",
    label: "أحوال شبه الجزيرة (الشريحة ٢)",
    hint: "الحالة السياسية والاقتصادية والدينية ص ٢٤",
  },
  {
    key: "tts-instability-change",
    group: "narration",
    label: "عدم الاستقرار وما الذي تغيّر (الشريحة ٣)",
    hint: "بلدة الأربعة أمراء وعودة الوحدة ص ٢٥",
  },
  {
    key: "tts-states-timeline",
    group: "narration",
    label: "الخط الزمني للدول (الشريحة ٤)",
    hint: "من تأسيس الدرعية إلى توحيد المملكة",
  },
  {
    key: "tts-pre-founding",
    group: "narration",
    label: "مانع المريدي وتأسيس الدرعية (الشريحة ٥)",
    hint: "مرحلة ما قبل التأسيس عام 850هـ ص ٢٨",
  },
  {
    key: "tts-diryah-emirs",
    group: "narration",
    label: "أمراء إمارة الدرعية (الشريحة ٦)",
    hint: "تعاقب الأمراء 850–1139هـ ص ٣١",
  },
  {
    key: "tts-founding-efforts",
    group: "narration",
    label: "تأسيس الدولة السعودية الأولى (الشريحة ٧)",
    hint: "الجهود السياسية والاقتصادية والاجتماعية",
  },
  {
    key: "tts-reform-dialogue",
    group: "narration",
    label: "الحوار التاريخي (الشريحة ٨)",
    hint: "«أبشر ببلاد خير من بلادك» ص ٣٤",
  },
  {
    key: "tts-founding-day",
    group: "narration",
    label: "يوم التأسيس وشعاره (الشريحة ٩)",
    hint: "العناصر الخمسة للشعار ص ٣٧",
  },
  {
    key: "tts-imams-match",
    group: "narration",
    label: "أئمة الدولة الأربعة (الشريحة ١٠)",
    hint: "من المؤسس إلى الإمام عبدالله بن سعود",
  },
  {
    key: "tts-defense-battles",
    group: "narration",
    label: "معارك الدفاع (الشريحة ١١)",
    hint: "الصفراء وتربة وعسير والرس والدرعية",
  },
  {
    key: "tts-unit-review",
    group: "narration",
    label: "تقويم الوحدة (الشريحة ١٢)",
    hint: "قراءة عبارات صح وخطأ الشاملة",
  },
];

let audioCtx: AudioContext | null = null;
let activeAudioEl: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playCustomOrSynthEffect(
  type: "correct" | "wrong" | "complete" | "reveal",
  customMap: Record<string, CustomSoundMeta>,
  volume = 0.8,
  muted = false
): void {
  if (muted || typeof window === "undefined") return;
  const slotKey =
    type === "correct"
      ? "fx-correct"
      : type === "wrong"
        ? "fx-wrong"
        : type === "reveal"
          ? "fx-reveal"
          : "fx-complete";

  if (customMap[slotKey]) {
    try {
      activeAudioEl?.pause();
      const audio = new Audio(
        `/api/sounds/${encodeURIComponent(slotKey)}?t=${encodeURIComponent(customMap[slotKey].updatedAt)}`
      );
      audio.volume = Math.min(1, Math.max(0, volume));
      activeAudioEl = audio;
      audio.play().catch(() => {});
      return;
    } catch {
      // fall through to synth
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const gainLevel = Math.min(0.35, Math.max(0.05, volume * 0.3));

  if (type === "correct") {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(gainLevel, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.25);
    });
  } else if (type === "reveal") {
    // Drumroll: نبضات سريعة متصاعدة ثم وتر مشرق لكشف النتيجة
    const rollFreqs = [392, 392, 440, 440, 493.88, 493.88, 523.25, 523.25];
    rollFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(gainLevel * 0.5, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.07);
    });
    // الوتر الختامي المشرق
    [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + 0.58);
      gain.gain.setValueAtTime(gainLevel, now + 0.58);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.58);
      osc.stop(now + 0.58 + 0.68);
    });
  } else if (type === "wrong") {
    const notes = [310, 250];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(gainLevel * 0.8, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.23);
    });
  } else {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(gainLevel, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.4);
    });
  }
}

export function speakNarration(
  stationKey: string,
  text: string,
  customMap: Record<string, CustomSoundMeta>,
  options: { volume: number; rate: number; muted: boolean; ttsEnabled: boolean }
): void {
  if (options.muted || typeof window === "undefined") return;
  const slotKey = `tts-${stationKey}`;

  if (customMap[slotKey]) {
    try {
      window.speechSynthesis?.cancel();
      activeAudioEl?.pause();
      const audio = new Audio(
        `/api/sounds/${encodeURIComponent(slotKey)}?t=${encodeURIComponent(customMap[slotKey].updatedAt)}`
      );
      audio.volume = Math.min(1, Math.max(0, options.volume));
      activeAudioEl = audio;
      audio.play().catch(() => {});
      return;
    } catch {
      // fallback to speechSynthesis
    }
  }

  if (!options.ttsEnabled || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ar-SA";
    utter.rate = options.rate;
    utter.volume = options.volume;
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
    if (arVoice) utter.voice = arVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore unsupported browser TTS
  }
}

export function stopAllAudio(): void {
  if (typeof window === "undefined") return;
  try {
    activeAudioEl?.pause();
    window.speechSynthesis?.cancel();
  } catch {
    // ignore
  }
}

function playCountdownTick(urgent: boolean, volume: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const gainLevel = Math.min(0.28, Math.max(0.04, volume * 0.26));

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  // نبضة أعلى حدة عند اقتراب انتهاء الوقت
  osc.frequency.setValueAtTime(urgent ? 1318.5 : 880, now);
  gain.gain.setValueAtTime(gainLevel, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (urgent ? 0.14 : 0.1));
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + (urgent ? 0.15 : 0.11));
}

/**
 * يشغّل نبضات/موسيقى العد التنازلي أثناء عداد سؤال المسابقة.
 * يعيد دالة لإيقاف الصوت عند كشف الإجابة أو انتهاء السؤال.
 */
export function startCountdownSound(
  customMap: Record<string, CustomSoundMeta>,
  volume = 0.8,
  muted = false,
  getRemainingSec?: () => number
): () => void {
  if (muted || typeof window === "undefined") return () => {};

  // موسيقى عد تنازلي مخصصة من المعلم (تُكرَّر حتى نهاية العداد)
  const custom = customMap["fx-countdown"];
  if (custom) {
    try {
      activeAudioEl?.pause();
      const audio = new Audio(
        `/api/sounds/fx-countdown?t=${encodeURIComponent(custom.updatedAt)}`
      );
      audio.loop = true;
      audio.volume = Math.min(1, Math.max(0, volume));
      activeAudioEl = audio;
      audio.play().catch(() => {});
      return () => {
        try {
          audio.pause();
        } catch {
          // ignore
        }
      };
    } catch {
      // fallback إلى النبضات المولّدة
    }
  }

  // نبضات مولّدة كل ثانية — تتسارع وتعلو حدة في آخر 5 ثوانٍ
  playCountdownTick(false, volume);
  const intervalId = window.setInterval(() => {
    const remaining = getRemainingSec ? getRemainingSec() : 99;
    playCountdownTick(remaining <= 5, volume);
  }, 1000);

  return () => window.clearInterval(intervalId);
}
