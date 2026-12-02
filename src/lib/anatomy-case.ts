export const carpalSteps = [
  {
    title: "Vaka brifingi",
    prompt: "Programda karpal tünel gevşetme yazıyor. Açık veya endoskopik yaklaşım henüz belirtilmemiş. Ekipman hazırlığını planlamadan önce hangi bilgiyi doğrularsınız?",
    choices: [
      { id: "approach", label: "Planlanan ameliyat yaklaşımını ve ona ait hazırlık listesini.", correct: true, feedback: "Planlanan yaklaşım, görüntüleme ve hazırlık ekipmanını etkileyebilir." },
      { id: "identical", label: "Ameliyat adı aynı olduğu için iki yaklaşımın ekipmanının aynı olduğunu.", correct: false, feedback: "Ameliyat adı iki yaklaşımı ayırt etmez. Ekipten planlanan yaklaşımı doğrulayın." },
    ],
  },
  {
    title: "Anatomiyi tanı",
    prompt: "Ekip, tünelin çatısının altında ve tendonların yüzeyelinde kalan yapıyı gösteriyor. Modelden veya katman listesinden bu yapıyı seçin.",
    choices: [
      { id: "nerve", label: "Median sinir", correct: true, feedback: "Median sinir tendonların yüzeyelinde ve bağın altında izlenir." },
      { id: "tendons", label: "Fleksör tendonlar", correct: false, feedback: "Tendonlar parmakları büken kaslarla bağlantılıdır. Daha yüzeydeki siniri arayın." },
      { id: "ligament", label: "Enine karpal bağ", correct: false, feedback: "Enine karpal bağ çatıyı oluşturur. Sorulan yapı bu çatının altında kalır." },
    ],
  },
  {
    title: "Hazırlığı doğrula",
    prompt: "Ekip planlanan yaklaşımın endoskopik olduğunu doğruladı. Eğitim vakasında hazırlığı ekibe nasıl geri bildirirsiniz?",
    choices: [
      { id: "verified", label: "Endoskopik yaklaşımı tekrar eder, ilgili görüntüleme ekipmanını ve hazırlık listesini ekiple doğrularım.", correct: true, feedback: "Yaklaşımı ve hazırlık durumunu birlikte haber vermek ekibin ortak planı doğrulamasını sağlar." },
      { id: "assumed", label: "Genel set hazırlığını bildirir ve görüntüleme ekipmanını varsayarım.", correct: false, feedback: "Genel set bilgisi yaklaşımın görüntüleme gereksinimini doğrulamaz." },
    ],
  },
] as const;

export type CaseState = { step: number; mistakes: number; solved: boolean };
export const startCase = (): CaseState => ({ step: 0, mistakes: 0, solved: false });

export function answerCase(state: CaseState, id: string) {
  const choice = carpalSteps[state.step]?.choices.find((item) => item.id === id);
  if (!choice || state.solved) return null;
  return {
    state: { ...state, mistakes: state.mistakes + Number(!choice.correct), solved: choice.correct },
    feedback: choice.feedback,
  };
}

export function advanceCase(state: CaseState): CaseState {
  return state.solved && state.step < carpalSteps.length
    ? { ...state, step: state.step + 1, solved: false }
    : state;
}
