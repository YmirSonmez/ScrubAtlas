import { readFile, readdir } from "node:fs/promises";
const unique = (values, label) => {
  if (new Set(values).size !== values.length) throw Error("Yinelenen " + label);
};
const url = (value) => {
  const target = new URL(value);
  if (target.protocol !== "https:" || target.username || target.password)
    throw Error("Geçersiz kaynak bağlantısı");
};
const data = async (name) =>
  JSON.parse(await readFile("data/" + name + ".json", "utf8"));
const registry = await data("sources");
unique(
  registry.map((row) => row.id),
  "kaynak",
);
for (const row of registry) {
  url(row.url);
  if (
    !row.name ||
    !row.license ||
    !row.trust ||
    !row.frequency ||
    typeof row.active !== "boolean" ||
    (row.active && row.ratePerSecond <= 0)
  )
    throw Error("Eksik kaynak kaydı " + row.id);
}
const questions = await data("quiz");
unique(
  questions.map((row) => row.id),
  "soru",
);
for (const row of questions) {
  url(row.source);
  if (
    !row.topic ||
    !row.prompt ||
    !row.reason ||
    row.options.length < 2 ||
    !Number.isInteger(row.correct) ||
    row.correct < 0 ||
    row.correct >= row.options.length
  )
    throw Error("Geçersiz soru " + row.id);
}
const works = await data("research");
for (const key of ["doi", "pmid", "pmcid", "url"])
  unique(
    works
      .map((row) => row[key]?.toLowerCase().replace(/\/$/, ""))
      .filter(Boolean),
    key,
  );
for (const item of works) {
  url(item.url);
  if (
    !item.title ||
    !item.topic ||
    item.status !== "Imported" ||
    item.fullTextRead !== false
  )
    throw Error("Geçersiz bibliyografik kayıt");
}
const notes = await data("research-notes");
unique(
  notes.map((item) => item.doi),
  "araştırma özeti",
);
for (const note of notes) {
  url(note.url);
  if (
    !works.some((item) => item.doi === note.doi) ||
    !note.license ||
    !note.attribution ||
    !note.summary ||
    !note.aim ||
    !note.findings ||
    !note.limitations ||
    !note.contribution ||
    !/^\d{4}-\d{2}-\d{2}$/.test(note.verified)
  )
    throw Error("Eksik araştırma özeti " + note.doi);
}
const files = (await readdir("content", { recursive: true })).filter((file) =>
  /\.mdx?$/.test(file),
);
unique(
  files.map((file) => file.replace(/\.mdx?$/, "").toLowerCase()),
  "içerik kimliği",
);
console.log(
  `${files.length} içerik, ${works.length} araştırma, ${questions.length} soru, ${registry.length} kaynak denetlendi.`,
);
