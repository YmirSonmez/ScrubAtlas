import reviewers from "../../data/clinical-reviewers.json";
import { z } from "astro/zod";
const https = z.url({ protocol: /^https$/ });
const date = z.iso.date();
export const kinds = [
  "instruments",
  "procedures",
  "sutures",
  "consumables",
  "devices",
  "theory",
  "practical-tips",
  "positioning",
  "draping",
  "table-management",
  "research",
  "scenarios",
  "quizzes",
  "flashcards",
  "glossary",
  "sources",
] as const;
export const statuses = [
  "Discovered",
  "Imported",
  "Draft",
  "Source Verified",
  "Clinical Review Required",
  "Approved",
  "Published",
  "Needs Update",
  "Rejected",
  "Archived",
] as const;
export const evidence = [
  "Klinik uygulama rehberi",
  "Sistematik derleme",
  "Meta-analiz",
  "Randomize kontrollü çalışma",
  "Gözlemsel araştırma",
  "Olgu sunumu",
  "Üretici teknik dokümanı",
  "Uzman görüşü",
  "Klinik deneyim",
  "Eğitim simülasyonu",
] as const;
const source = z.object({
  name: z.string().min(2),
  url: https,
  doi: z
    .string()
    .regex(/^10\.\d{4,9}\/.+$/)
    .optional(),
  pmid: z.string().regex(/^\d+$/).optional(),
});
const text = z.string().min(2);
const terms = z.array(text).default([]);
export const instrumentModel = z.object({
  englishName: text,
  regionalAliases: terms,
  category: text,
  variants: terms,
  tipProfiles: terms,
  dimensions: terms,
  branches: terms,
  procedures: terms,
  similar: terms,
  alternatives: terms,
  inspection: text,
  care: text,
  tablePlacement: text,
});
export const sutureModel = z
  .object({
    material: text,
    brand: text.optional(),
    absorbability: z.enum(["Emilebilir", "Emilimsiz"]),
    construction: z.enum(["Monofilament", "Multifilament"]),
    origin: z.enum(["Doğal", "Sentetik"]),
    usp: terms,
    metric: terms,
    needleGeometries: terms,
    absorption: text.optional(),
    tensileRetention: text.optional(),
    ifu: https.optional(),
  })
  .refine(
    (data) => (!data.absorption && !data.tensileRetention) || Boolean(data.ifu),
    { message: "Ürüne özgü emilim veya çekme dayanımı için IFU gerekir." },
  );
export const consumableModel = z.object({
  mechanism: text,
  indications: terms,
  preparation: text,
  warnings: terms,
  contraindications: terms,
  storage: text,
  alternatives: terms,
  ifu: https,
});
export const procedureModel = z.object({
  anatomy: text,
  indications: terms,
  phases: terms,
  position: text,
  positionRisks: terms,
  prep: text,
  draping: text,
  instruments: terms,
  sets: terms,
  supplies: terms,
  devices: terms,
  sutures: terms,
  mayo: text,
  backTable: text,
  tray: text,
  anticipation: terms,
  counts: text,
  risks: terms,
  dressing: text,
  followUp: text,
});
export const schema = z
  .object({
    title: z.string().min(3),
    description: z.string().min(12),
    keywords: z.array(z.string()).default([]),
    status: z.enum(statuses),
    evidence: z.enum(evidence),
    clinical: z.boolean(),
    author: z.string().min(2),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    published: date.optional(),
    updated: date,
    verified: date.optional(),
    specialty: z.string().default("Genel"),
    category: z.string().default("Eğitim"),
    level: z.enum(["Başlangıç", "Orta", "İleri", "Uzman"]).default("Başlangıç"),
    sources: z.array(source).min(1),
    claims: z
      .array(
        z.object({
          text: z.string().min(10),
          source: z.number().int().nonnegative(),
        }),
      )
      .default([]),
    review: z
      .object({
        name: z.string().min(3),
        account: z.string().min(1),
        date,
        reference: https,
      })
      .optional(),
    instrument: instrumentModel.optional(),
    suture: sutureModel.optional(),
    consumable: consumableModel.optional(),
    procedure: procedureModel.optional(),
    specifications: z.record(z.string(), z.string()).default({}),
    images: z
      .array(
        z.object({
          url: https,
          asset: z
            .string()
            .regex(/^\/illustrations\/[a-z0-9-]+\.svg$/)
            .optional(),
          creator: z.string().min(2),
          license: z.string().min(2),
          attribution: z.string().min(2),
          permission: z.string().min(2),
          alt: z.string().min(5),
        }),
      )
      .default([]),
  })
  .superRefine((data, ctx) => {
    const add = (message: string) => ctx.addIssue({ code: "custom", message });
    if (data.claims.some((claim) => claim.source >= data.sources.length))
      add("İddia geçerli bir kaynağa bağlanmalıdır.");
    if (data.status === "Approved" || data.status === "Published") {
      if (!data.verified || data.verified > data.updated)
        add("Kaynak doğrulama tarihi gereklidir.");
      if (
        data.status === "Published" &&
        (!data.published || data.published > data.updated)
      )
        add("Yayın tarihi geçersiz.");
      if (
        data.clinical &&
        (!data.review ||
          !(reviewers as string[]).includes(data.review.account) ||
          !data.claims.length ||
          data.review.date < data.verified! ||
          data.review.date > data.updated)
      )
        add(
          "Klinik yayın için inceleme kaydı ve kaynaklı iddialar gereklidir.",
        );
    }
  });
