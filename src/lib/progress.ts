export const key = "scrubatlas-progress-v1";
export const day = (now = Date.now()) =>
  new Date(now + 10800000).toISOString().slice(0, 10);
export const initial = () => ({
  read: [] as string[],
  favorites: [] as string[],
  quizzes: 0,
  days: [] as string[],
  wrong: [] as string[],
  starred: [] as string[],
  answers: {} as Record<string, { correct: number; total: number }>,
  cards: {} as Record<string, { box: number; due: string }>,
  goal: 5,
  last: "",
});
export type Progress = ReturnType<typeof initial>;
const isList = (x: unknown): x is string[] =>
  Array.isArray(x) &&
  x.length <= 20000 &&
  x.every((v) => typeof v === "string" && v.length <= 200);
const isDate = (x: unknown): x is string =>
  typeof x === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(x) &&
  Number.isFinite(Date.parse(x));
export function validate(value: unknown): Progress {
  if (!value || typeof value !== "object")
    throw Error("Geçersiz öğrenme dosyası.");
  const v = { ...initial(), ...value } as Progress;
  if (
    ![v.read, v.favorites, v.days, v.wrong, v.starred].every(isList) ||
    !v.days.every(isDate) ||
    !Number.isSafeInteger(v.quizzes) ||
    v.quizzes < 0 ||
    typeof v.last !== "string" ||
    v.last.length > 200 ||
    !Number.isInteger(v.goal) ||
    v.goal < 1 ||
    v.goal > 100 ||
    !v.cards ||
    typeof v.cards !== "object" ||
    Array.isArray(v.cards) ||
    !v.answers ||
    typeof v.answers !== "object" ||
    Array.isArray(v.answers)
  )
    throw Error("Öğrenme verisi şeması geçersiz.");
  for (const data of Object.values(v.cards))
    if (
      !data ||
      !Number.isInteger(data.box) ||
      data.box < 0 ||
      data.box > 4 ||
      !isDate(data.due)
    )
      throw Error("Tekrar kaydı geçersiz.");
  for (const data of Object.values(v.answers))
    if (
      !data ||
      !Number.isSafeInteger(data.total) ||
      !Number.isSafeInteger(data.correct) ||
      data.correct < 0 ||
      data.correct > data.total
    )
      throw Error("Sınav kaydı geçersiz.");
  return {
    read: [...new Set(v.read)],
    favorites: [...new Set(v.favorites)],
    days: [...new Set(v.days)],
    wrong: [...new Set(v.wrong)],
    starred: [...new Set(v.starred)],
    quizzes: v.quizzes,
    last: v.last,
    goal: v.goal,
    cards: v.cards,
    answers: v.answers,
  };
}
export function load() {
  try {
    return validate(JSON.parse(localStorage.getItem(key) || "null"));
  } catch {
    return initial();
  }
}
export function save(data: Progress) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function activity(data: Progress) {
  const today = day();
  if (!data.days.includes(today)) data.days.push(today);
}
export function streak(days: string[], now = Date.now()) {
  const dates = new Set(days);
  let start = dates.has(day(now)) ? 0 : 1;
  let count = 0;
  while (dates.has(day(now - start * 86400000))) {
    start++;
    count++;
  }
  return count;
}
export function normalize(input: string) {
  return input
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
