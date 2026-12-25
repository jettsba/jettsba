export default {
  id: "lightweight",
  icon: "icon.webp",
  title: "Lightweight",
  tagline: {
    en: "A training log with an interface unlike the others",
    ru: "Дневник тренировок с интерфейсом, не похожим на другие",
  },
  kind: "pet",
  note: { en: "React, server and deploy, all solo", ru: "React, сервер и деплой в одни руки" },

  from: "2026-09",
  to: null,
  role: { en: "Solo project", ru: "Делаю один" },
  scope: {
    en: ["Design", "Frontend", "Server", "Deploy"],
    ru: ["Дизайн", "Фронтенд", "Сервер", "Деплой"],
  },
  stack: ["TypeScript", "React", "Vite", "HTML", "CSS", "REST API", "Docker", "Linux VPS", "Git"],
  also: ["Zustand", "Recharts", "Node.js", "SQLite", "Vitest"],
  links: [
    {
      label: { en: "Open the app", ru: "Открыть приложение" },
      href: "https://app.lightweight.lol",
    },
    { label: { en: "Website", ru: "Сайт" }, href: "https://lightweight.lol/en/" },
    { label: "GitHub", href: "https://github.com/jettsba/Lightweight" },
  ],

  shotsByLang: true,
  shots: [
    { id: "workout", label: { en: "Workout", ru: "Тренировка" }, phones: 3 },
    { id: "progress", label: { en: "Progress", ru: "Прогресс" }, phones: 3 },
    { id: "body", label: { en: "Journal", ru: "Журнал" }, phones: 3 },
    { id: "plan", label: { en: "Plan", ru: "План" }, phones: 3 },
  ],

  stats: [],

  lead: {
    en: "A complete product made by one person: the interface, the logic, the server and the releases. A strength training log that knows the training program and takes past results into account, so it works out the weight for the next set itself. All of that logic is typed, tested and shared by the client and the server.",
    ru: "Полноценный продукт, который я сделал один: интерфейс, логика, сервер и релизы. Дневник силовых тренировок, который знает программу тренировок и учитывает прошлые результаты, поэтому сам считает вес на следующий подход. Вся эта логика типизирована, покрыта тестами и общая для клиента и сервера.",
  },
  points: {
    en: [
      [
        "Shared logic",
        "Progression, plans and formatting sit in one TypeScript layer, and the browser and the server run the very same code, so they physically can't count differently.",
      ],
      [
        "Progression",
        "Standard double progression, reverse pyramids, supersets, deload weeks. The training plan sets the rules, and the code says when to add weight, hold it or step back.",
      ],
      [
        "Small server",
        "Plain Node and SQLite without dependencies. Sign-in and sign-up by a code from an email, the database keeps no passwords.",
      ],
      [
        "Releases",
        "A push goes through type checks and tests, gets built into Docker, and the build has to live through a whole workout. A bad version rolls itself back.",
      ],
    ],
    ru: [
      [
        "Общая логика",
        "Прогрессия, планы и форматирование лежат в одном слое на TypeScript, а браузер и сервер выполняют один и тот же код, поэтому посчитать по-разному не могут физически.",
      ],
      [
        "Прогрессия",
        "Есть стандартная двойная прогрессия, обратная пирамида, суперсеты, разгрузочные недели. Правила задает тренировочный план, а код говорит, когда прибавить вес, удержать или снизить.",
      ],
      [
        "Маленький сервер",
        "Чистый Node и SQLite без зависимостей. Вход и регистрация по коду из письма, паролей база не хранит.",
      ],
      [
        "Релизы",
        "Пуш проходит проверку типов и тесты, собирается в Docker, и сборка должна пережить целую тренировку. Плохая версия откатывается сама.",
      ],
    ],
  },

  cover({ field, lines, colX, STEP, BAR, REST, INK, HOT }) {
    const N = [5, 4, 3, 1];
    const plate = (c) => `M${colX(c)} ${50 - N[c] * STEP}v${N[c] * 2 * STEP}`;
    return (
      field((c, r) => (r === 5 || Math.abs(r - 5) <= (N[c] || 0) ? 0 : REST)) +
      lines("M-10 50H210", INK, 1.2) +
      lines(plate(0) + plate(1) + plate(2), INK, BAR) +
      lines(plate(3), HOT, BAR)
    );
  },
};
