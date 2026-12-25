"use client";

import { LESSON_IMAGES } from "@/lib/lesson-images";
import { STATIONS, type LessonSceneId, type StationSlide } from "@/lib/lesson-data";
import type { AppSettings } from "@/lib/settings";
import { useRef, useState } from "react";

type Obj = Record<string, unknown>;

const SCENE_IDS = Object.keys(LESSON_IMAGES) as LessonSceneId[];

function setAt(obj: Obj, path: (string | number)[], value: unknown): Obj {
  const [head, ...rest] = path;
  if (rest.length === 0) {
    if (typeof head === "number") {
      const arr = Array.isArray(obj) ? [...(obj as unknown as unknown[])] : [];
      arr[head] = value;
      return arr as unknown as Obj;
    }
    return { ...obj, [head]: value };
  }
  const existing =
    typeof head === "number"
      ? (obj as unknown as unknown[])[head]
      : obj[head];
  const child = (existing ?? (typeof rest[0] === "number" ? [] : {})) as Obj;
  if (typeof head === "number") {
    const arr = [...((Array.isArray(obj) ? obj : []) as unknown as unknown[])];
    arr[head] = setAt(child, rest, value);
    return arr as unknown as Obj;
  }
  return { ...obj, [head]: setAt(child, rest, value) };
}

function getAt(obj: Obj, path: (string | number)[]): unknown {
  let cur: unknown = obj;
  for (const p of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[String(p)];
  }
  return cur;
}

function Txt({
  label,
  value,
  onChange,
  textarea = false,
  rows = 1,
  dir = "rtl",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  rows?: number;
  dir?: "rtl" | "ltr";
}) {
  return (
    <label className="block">
      <span className="mb-0.5 block text-xs font-black text-slate-600">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          dir={dir}
          className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-mosque-teal"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          dir={dir}
          className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-mosque-teal"
        />
      )}
    </label>
  );
}

function SceneSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-0.5 block text-xs font-black text-slate-600">الصورة المشهدية</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-mosque-teal"
      >
        {SCENE_IDS.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
    </label>
  );
}

function OptionsEditor({
  options,
  answer,
  onChangeOptions,
  onChangeAnswer,
}: {
  options: string[];
  answer: number;
  onChangeOptions: (v: string[]) => void;
  onChangeAnswer: (v: number) => void;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
      <p className="text-xs font-black text-mosque-deep">الخيارات + الإجابة الصحيحة:</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((opt, i) => (
          <input
            key={i}
            value={opt}
            onChange={(e) => {
              const next = [...options];
              next[i] = e.target.value;
              onChangeOptions(next);
            }}
            className="rounded-lg border-2 border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-mosque-teal"
          />
        ))}
      </div>
      <select
        value={answer}
        onChange={(e) => onChangeAnswer(Number(e.target.value))}
        className="rounded-lg border-2 border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-black"
      >
        {options.map((_, i) => (
          <option key={i} value={i}>
            الصحيحة: الخيار {i + 1}
          </option>
        ))}
      </select>
    </div>
  );
}

function LinesArea({
  label,
  lines,
  onChange,
  rows = 4,
}: {
  label: string;
  lines: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  return (
    <Txt
      label={label}
      textarea
      rows={rows}
      value={lines.join("\n")}
      onChange={(v) => onChange(v.split("\n").filter((x) => x.trim().length > 0))}
    />
  );
}

function SlideEditor({
  slide,
  override,
  onChangeOverride,
}: {
  slide: StationSlide;
  override: Obj | undefined;
  onChangeOverride: (next: Obj | undefined) => void;
}) {
  const base = slide as unknown as Obj;
  const o: Obj = override ?? {};
  const modified = Boolean(override && Object.keys(override).length > 0);

  function set(path: (string | number)[], value: unknown) {
    onChangeOverride(setAt(o, path, value));
  }

  const get = (path: (string | number)[], fallback: unknown = ""): string => {
    const v = getAt(o, path);
    if (v !== undefined) return String(v);
    const b = getAt(base, path);
    return b === undefined ? String(fallback) : String(b);
  };

  const getLines = (path: (string | number)[]): string[] => {
    const v = getAt(o, path) ?? getAt(base, path);
    return Array.isArray(v) ? (v as string[]) : [];
  };

  const qPrompt = get(["question", "prompt"]) || get(["checkQuestion", "prompt"]);
  const qOptions = getLines(["question", "options"]).length
    ? getLines(["question", "options"])
    : getLines(["checkQuestion", "options"]);
  const qExplain = get(["question", "explain"]) || get(["checkQuestion", "explain"]);
  const qAnswerRaw = getAt(o, ["question", "answer"]) ?? getAt(o, ["checkQuestion", "answer"]) ?? getAt(base, ["question", "answer"]) ?? getAt(base, ["checkQuestion", "answer"]);
  const qAnswer = typeof qAnswerRaw === "number" ? qAnswerRaw : 0;
  const qPath = slide.type === "learn-check" ? "checkQuestion" : "question";
  const hasQuestion = slide.type !== "order-duas" && slide.type !== "textbook-fill" && slide.type !== "match-dua" && slide.type !== "truefalse";

  return (
    <div className="rounded-2xl border-2 border-emerald-100 bg-white p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-black text-mosque-deep">
          {slide.icon} {slide.title}
          <span className="mr-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800">
            {slide.page}
          </span>
        </p>
        <div className="flex items-center gap-2">
          {modified && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-800">
              معدّل ✅
            </span>
          )}
          <button
            type="button"
            onClick={() => onChangeOverride(undefined)}
            className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-black text-amber-700 hover:bg-amber-50 cursor-pointer"
          >
            ↩️ استعادة الأصلي
          </button>
        </div>
      </div>

      {/* الحقول العامة */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Txt label="العنوان" value={get(["title"])} onChange={(v) => set(["title"], v)} />
        <Txt label="الوصف الفرعي" value={get(["subtitle"])} onChange={(v) => set(["subtitle"], v)} />
        <Txt label="الأيقونة (إيموجي)" value={get(["icon"])} onChange={(v) => set(["icon"], v)} />
        <Txt label="الصفحة" value={get(["page"])} onChange={(v) => set(["page"], v)} />
        <div>
          <span className="mb-0.5 block text-xs font-black text-slate-600">النقاط</span>
          <input
            type="number"
            min={1}
            max={50}
            value={Number(getAt(o, ["maxPoints"]) ?? slide.maxPoints)}
            onChange={(e) => set(["maxPoints"], Math.max(1, Math.round(Number(e.target.value))))}
            className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-mosque-teal"
          />
        </div>
        <Txt label="النص الصوتي (قراءة الشريحة)" value={get(["tts"])} onChange={(v) => set(["tts"], v)} textarea rows={2} />
      </div>

      {/* حقول حسب نوع الشريحة */}
      {slide.type === "learn-check" && (
        <div className="space-y-3">
          <p className="text-sm font-black text-mosque-teal">كتل المحتوى:</p>
          {(getAt(o, ["blocks"]) ?? slide.blocks) as Obj[] && (
            <>
              {slide.blocks.map((b, idx) => {
                const bObj = (getAt(o, ["blocks", idx]) ?? b) as Obj;
                const kind = (bObj as { kind?: string }).kind;
                return (
                  <div key={idx} className="rounded-xl border border-emerald-100 bg-slate-50/50 p-3 space-y-2">
                    <p className="text-xs font-black text-slate-500">كتلة {idx + 1} ({kind})</p>
                    {kind === "image" && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <SceneSelect
                          value={String((bObj as { scene?: string }).scene ?? "unit-cover")}
                          onChange={(v) => set(["blocks", idx, "scene"], v)}
                        />
                        <Txt label="التعليق أسفل الصورة" value={String((bObj as { caption?: string }).caption ?? "")} onChange={(v) => set(["blocks", idx, "caption"], v)} />
                      </div>
                    )}
                    {kind === "highlight" && (
                      <div className="grid gap-2">
                        <Txt label="عنوان الإطار" value={String((bObj as { title?: string }).title ?? "")} onChange={(v) => set(["blocks", idx, "title"], v)} />
                        <Txt label="نص الإطار" value={String((bObj as { text?: string }).text ?? "")} onChange={(v) => set(["blocks", idx, "text"], v)} textarea rows={2} />
                      </div>
                    )}
                    {kind === "list" && (
                      <div className="grid gap-2">
                        <Txt label="عنوان القائمة (اختياري)" value={String((bObj as { title?: string }).title ?? "")} onChange={(v) => set(["blocks", idx, "title"], v)} />
                        <LinesArea
                          label="عناصر القائمة (كل عنصر في سطر)"
                          lines={(getAt(o, ["blocks", idx, "items"]) ?? (bObj as { items?: string[] }).items ?? []) as string[]}
                          onChange={(v) => set(["blocks", idx, "items"], v)}
                        />
                      </div>
                    )}
                    {kind === "hadith" && (
                      <div className="grid gap-2">
                        <Txt label="المقدمة" value={String((bObj as { narrator?: string }).narrator ?? "")} onChange={(v) => set(["blocks", idx, "narrator"], v)} />
                        <Txt label="النص" value={String((bObj as { text?: string }).text ?? "")} onChange={(v) => set(["blocks", idx, "text"], v)} textarea rows={2} />
                        <Txt label="المصدر" value={String((bObj as { source?: string }).source ?? "")} onChange={(v) => set(["blocks", idx, "source"], v)} />
                      </div>
                    )}
                    {kind === "enrichment" && (
                      <div className="space-y-2">
                        {((bObj as { items?: Obj[] }).items ?? []).map((item, ii) => (
                          <div key={ii} className="grid gap-2 rounded-lg border border-amber-200 bg-amber-50/40 p-2.5 sm:grid-cols-2">
                            <Txt label={`بطاقة ${ii + 1} — المقدمة`} value={String(item.intro ?? "")} onChange={(v) => set(["blocks", idx, "items", ii, "intro"], v)} textarea rows={2} />
                            <Txt label="النص المميز" value={String(item.dua ?? "")} onChange={(v) => set(["blocks", idx, "items", ii, "dua"], v)} textarea rows={2} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {slide.type === "story-mcq" && (
        <div className="grid gap-2">
          <Txt label="شارة النشاط" value={get(["badge"])} onChange={(v) => set(["badge"], v)} />
          <Txt label="نص القصة/الموقف" value={get(["story"])} onChange={(v) => set(["story"], v)} textarea rows={4} />
          <Txt label="صيغة السؤال" value={get(["questionPrompt"])} onChange={(v) => set(["questionPrompt"], v)} />
          <SceneSelect value={String(getAt(o, ["scene"]) ?? (slide as unknown as { scene: string }).scene)} onChange={(v) => set(["scene"], v)} />
        </div>
      )}

      {slide.type === "order-duas" && (
        <div className="space-y-3">
          {(slide.tasks as unknown as Obj[]).map((t, idx) => (
            <div key={idx} className="rounded-xl border border-emerald-100 bg-slate-50/50 p-3 space-y-2">
              <Txt label={`مهمة ${idx + 1} — العنوان`} value={String((getAt(o, ["tasks", idx, "label"]) ?? (t as { label?: string }).label) ?? "")} onChange={(v) => set(["tasks", idx, "label"], v)} />
              <LinesArea
                label="العناصر بالترتيب الصحيح (كل عنصر في سطر)"
                lines={(getAt(o, ["tasks", idx, "chunks"]) ?? (t as { chunks?: string[] }).chunks ?? []) as string[]}
                onChange={(v) => set(["tasks", idx, "chunks"], v)}
                rows={6}
              />
            </div>
          ))}
          <Txt label="رسالة النجاح" value={get(["success"])} onChange={(v) => set(["success"], v)} />
        </div>
      )}

      {slide.type === "textbook-fill" && (
        <div className="space-y-3">
          <Txt label="التعليمات" value={get(["prompt"])} onChange={(v) => set(["prompt"], v)} />
          {(slide.cards as unknown as Obj[]).map((c, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-emerald-100 bg-slate-50/50 p-3 sm:grid-cols-2">
              <Txt label={`بطاقة ${idx + 1} — السؤال`} value={String((getAt(o, ["cards", idx, "redQuestion"]) ?? (c as { redQuestion?: string }).redQuestion) ?? "")} onChange={(v) => set(["cards", idx, "redQuestion"], v)} textarea rows={2} />
              <Txt label="النص المميز" value={String((getAt(o, ["cards", idx, "duaText"]) ?? (c as { duaText?: string }).duaText) ?? "")} onChange={(v) => set(["cards", idx, "duaText"], v)} textarea rows={2} />
              <SceneSelect
                value={String((getAt(o, ["cards", idx, "scene"]) ?? (c as { scene?: string }).scene) ?? "unit-cover")}
                onChange={(v) => set(["cards", idx, "scene"], v)}
              />
            </div>
          ))}
          <LinesArea label="بنك الكلمات (كل كلمة في سطر)" lines={getLines(["bank"])} onChange={(v) => set(["bank"], v)} rows={2} />
          <Txt label="رسالة النجاح" value={get(["success"])} onChange={(v) => set(["success"], v)} />
        </div>
      )}

      {slide.type === "match-dua" && (
        <div className="space-y-3">
          <Txt label="التعليمات" value={get(["prompt"])} onChange={(v) => set(["prompt"], v)} />
          {(slide.pairs as unknown as Obj[]).map((p, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-emerald-100 bg-slate-50/50 p-3 sm:grid-cols-2">
              <Txt label={`زوج ${idx + 1} — النص العلوي`} value={String((getAt(o, ["pairs", idx, "dua"]) ?? (p as { dua?: string }).dua) ?? "")} onChange={(v) => set(["pairs", idx, "dua"], v)} textarea rows={2} />
              <Txt label="اسم البطاقة المستهدفة" value={String((getAt(o, ["pairs", idx, "targetLabel"]) ?? (p as { targetLabel?: string }).targetLabel) ?? "")} onChange={(v) => set(["pairs", idx, "targetLabel"], v)} />
              <Txt label="تلميح أسفل الصورة" value={String((getAt(o, ["pairs", idx, "footHint"]) ?? (p as { footHint?: string }).footHint) ?? "")} onChange={(v) => set(["pairs", idx, "footHint"], v)} />
              <SceneSelect
                value={String((getAt(o, ["pairs", idx, "scene"]) ?? (p as { scene?: string }).scene) ?? "unit-cover")}
                onChange={(v) => set(["pairs", idx, "scene"], v)}
              />
            </div>
          ))}
          <Txt label="رسالة النجاح" value={get(["success"])} onChange={(v) => set(["success"], v)} />
        </div>
      )}

      {slide.type === "hadith-eval" && (
        <div className="grid gap-2">
          <Txt label="شارة" value={get(["badge"])} onChange={(v) => set(["badge"], v)} />
          <Txt label="مقدمة النص" value={get(["hadithPrefix"])} onChange={(v) => set(["hadithPrefix"], v)} />
          <Txt label="النص الرئيس" value={get(["hadithText"])} onChange={(v) => set(["hadithText"], v)} textarea rows={2} />
          <Txt label="المصدر" value={get(["hadithSource"])} onChange={(v) => set(["hadithSource"], v)} textarea rows={2} />
        </div>
      )}

      {slide.type === "truefalse" && (
        <div className="space-y-2">
          <Txt label="التعليمات" value={get(["prompt"])} onChange={(v) => set(["prompt"], v)} />
          {(slide.statements as unknown as Obj[]).map((st, idx) => {
            const cur = (getAt(o, ["statements", idx]) ?? st) as Obj;
            return (
              <div key={idx} className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-100 bg-slate-50/50 p-2.5">
                <input
                  value={String(cur.text ?? "")}
                  onChange={(e) => set(["statements", idx, "text"], e.target.value)}
                  className="min-w-60 flex-1 rounded-lg border-2 border-emerald-200 bg-white px-2.5 py-1.5 text-sm font-bold outline-none focus:border-mosque-teal"
                />
                <button
                  type="button"
                  onClick={() => set(["statements", idx, "answer"], !Boolean(cur.answer))}
                  className={`rounded-lg px-3 py-1.5 text-sm font-black cursor-pointer ${cur.answer ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}
                >
                  {cur.answer ? "✔ صح" : "✘ خطأ"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* سؤال الاختيار من متعدد للأنواع الداعمة */}
      {hasQuestion && (
        <div className="space-y-2 rounded-xl border-2 border-emerald-200 bg-white p-3">
          <p className="text-sm font-black text-mosque-deep">❓ سؤال التثبيت:</p>
          <Txt label="صيغة السؤال" value={qPrompt} onChange={(v) => set([qPath, "prompt"], v)} textarea rows={2} />
          <OptionsEditor
            options={qOptions.length ? qOptions : ["", "", ""]}
            answer={qAnswer}
            onChangeOptions={(v) => set([qPath, "options"], v)}
            onChangeAnswer={(v) => set([qPath, "answer"], v)}
          />
          <Txt label="شرح الإجابة" value={qExplain} onChange={(v) => set([qPath, "explain"], v)} textarea rows={2} />
        </div>
      )}
    </div>
  );
}

/* ═════════ محرر الصور ═════════ */
export function LessonImagesEditor({
  settings,
  onChange,
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  function setImage(scene: string, dataUri: string) {
    onChange({
      ...settings,
      customImages: { ...settings.customImages, [scene]: dataUri },
    });
  }

  function restoreImage(scene: string) {
    const next = { ...settings.customImages };
    delete next[scene];
    onChange({ ...settings, customImages: next });
  }

  function handleFile(scene: string, file: File) {
    setBusy(scene);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        let uri = canvas.toDataURL("image/jpeg", 0.82);
        if (uri.length > 450_000) {
          canvas.width = Math.round(canvas.width * 0.75);
          canvas.height = Math.round(canvas.height * 0.75);
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          uri = canvas.toDataURL("image/jpeg", 0.72);
        }
        setImage(scene, uri);
        setBusy(null);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-3">
      <p className="rounded-2xl bg-mosque-sand px-4 py-2.5 text-xs font-bold text-mosque-deep">
        🖼️ ارفع صورة بديلة لأي مشهد في الدرس (تُخزَّن داخل قاعدة البيانات وتظهر
        فوراً للطلاب والسبورة) أو استعد الصورة الأصلية.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {SCENE_IDS.map((scene) => {
          const custom = settings.customImages[scene];
          const src = custom ?? LESSON_IMAGES[scene];
          return (
            <div key={scene} className="rounded-2xl border border-emerald-100 bg-white p-2.5">
              <img src={src} alt={scene} className="h-24 w-full rounded-xl object-cover" />
              <p className="mt-1.5 truncate text-center text-[11px] font-black text-slate-600" title={scene}>
                {scene}
              </p>
              <p className="text-center text-[10px] font-black">
                {custom ? (
                  <span className="text-emerald-700">مخصصة ✅</span>
                ) : (
                  <span className="text-slate-400">أصلية</span>
                )}
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-1">
                <button
                  type="button"
                  disabled={busy === scene}
                  onClick={() => inputRefs.current[scene]?.click()}
                  className="rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[11px] font-black text-mosque-deep hover:bg-mosque-mint cursor-pointer"
                >
                  {busy === scene ? "⏳..." : "📤 استبدال"}
                </button>
                {custom && (
                  <button
                    type="button"
                    onClick={() => restoreImage(scene)}
                    className="rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-black text-amber-700 hover:bg-amber-50 cursor-pointer"
                  >
                    ↩️
                  </button>
                )}
              </div>
              <input
                ref={(el) => {
                  inputRefs.current[scene] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(scene, f);
                  e.target.value = "";
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═════════ محرر محتوى الشرائح ═════════ */
export function LessonContentEditor({
  settings,
  onChange,
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
}) {
  function changeOverride(key: string, next: Obj | undefined) {
    const custom = { ...settings.customSlides };
    if (next && Object.keys(next).length > 0) {
      custom[key] = next;
    } else {
      delete custom[key];
    }
    onChange({ ...settings, customSlides: custom });
  }

  const modifiedCount = Object.keys(settings.customSlides).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-mosque-sand px-4 py-2.5">
        <p className="text-xs font-bold text-mosque-deep">
          📝 عدّل نصوص وأنشطة وأسئلة كل شريحة؛ تُحفظ تعديلاتك فوق محتوى الدرس
          الأصلي وتظهر للطلاب والسبورة. ({modifiedCount} شريحة معدّلة)
        </p>
        {modifiedCount > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...settings, customSlides: {} })}
            className="rounded-lg border border-amber-400 bg-white px-3 py-1 text-xs font-black text-amber-700 hover:bg-amber-50 cursor-pointer"
          >
            ↩️ استعادة كل الشرائح الأصلية
          </button>
        )}
      </div>

      <div className="space-y-4">
        {STATIONS.map((slide) => (
          <SlideEditor
            key={slide.key}
            slide={slide}
            override={settings.customSlides[slide.key] as Obj | undefined}
            onChangeOverride={(next) => changeOverride(slide.key, next)}
          />
        ))}
      </div>
    </div>
  );
}
