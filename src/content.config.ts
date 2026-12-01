import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { schema } from "./lib/schema";
const collection = (name: string) =>
  defineCollection({
    loader: glob({ base: "./content", pattern: name + "/**/*.{md,mdx}" }),
    schema: schema.superRefine((data, ctx) => {
      const expected = (
        {
          instruments: "instrument",
          sutures: "suture",
          consumables: "consumable",
          procedures: "procedure",
        } as const
      )[name as "instruments" | "sutures" | "consumables" | "procedures"];
      if (
        data.clinical &&
        (data.status === "Approved" || data.status === "Published") &&
        expected &&
        !data[expected]
      )
        ctx.addIssue({
          code: "custom",
          message:
            "Onaylı klinik atlas kaydında yapılandırılmış " +
            expected +
            " verisi gereklidir.",
        });
    }),
  });
export const collections = {
  instruments: collection("instruments"),
  procedures: collection("procedures"),
  sutures: collection("sutures"),
  consumables: collection("consumables"),
  devices: collection("devices"),
  theory: collection("theory"),
  "practical-tips": collection("practical-tips"),
  positioning: collection("positioning"),
  draping: collection("draping"),
  "table-management": collection("table-management"),
  research: collection("research"),
  scenarios: collection("scenarios"),
  quizzes: collection("quizzes"),
  flashcards: collection("flashcards"),
  glossary: collection("glossary"),
  sources: collection("sources"),
};
