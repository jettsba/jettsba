export default {
  id: "casefiles",
  icon: "icon.svg",
  title: { en: "Case-file search", ru: "Поиск по делам" },
  tagline: {
    en: "Internal system of a legal agency",
    ru: "Внутренняя система юридического агентства",
  },
  kind: "commercial",
  note: { en: "In use at the agency", ru: "Используется в агентстве" },

  from: "2025-11",
  to: "2026-03",
  role: { en: "Frontend developer, team of two", ru: "Фронтенд-разработчик, команда из двух" },
  scope: {
    en: ["Interface", "Frontend", "API integration"],
    ru: ["Интерфейс", "Фронтенд", "Работа с API"],
  },
  stack: ["TypeScript", "React", "Vite", "REST API", "HTML", "CSS", "Git"],
  also: ["Tailwind"],
  links: [],

  nda: { en: "Under NDA, no screenshots", ru: "Под NDA, без скриншотов" },
  stats: [],

  lead: {
    en: "Together with a backend developer I built an internal system for a legal agency: it automates the search of commercial court cases and puts together commercial offers. It works and is in use to this day.",
    ru: "В паре с бэкенд-разработчиком реализовал внутреннюю систему для юридического агентства: она автоматизирует поиск арбитражных дел и составление коммерческих предложений. Работает и используется по сей день.",
  },
  points: {
    en: [
      [
        "My part",
        "The whole frontend in React and TypeScript, and its connection to the backend. The second developer was in charge of the server: the parser of court cases, the database and the API. We agreed on the format of the data together.",
      ],
      [
        "Search",
        "Filters, results and a document viewer. By a case number the system brings together the court, the judge, the amount of the claim and the details of both sides, and any field is copied in one click.",
      ],
      [
        "Offer in one click",
        "Every employee keeps their own templates with variables in the account. Names, amounts and dates go into the commercial offer straight from the case.",
      ],
      [
        "After the launch",
        "Support, updates and small features that the lawyers asked for while working.",
      ],
    ],
    ru: [
      [
        "Моя часть",
        "Весь фронтенд на React и TypeScript и связь с бэкендом. Сервером занимался второй разработчик: парсер судебных дел, база и API. Формат данных согласовывали вместе.",
      ],
      [
        "Поиск",
        "Фильтры, выдача и просмотр документов. По номеру дела система собирает на одном экране суд, судью, сумму иска и данные обеих сторон, любое поле копируется в один клик.",
      ],
      [
        "Формирование КП в клик",
        "У каждого сотрудника в аккаунте свои шаблоны с переменными. Имена, суммы и даты подставляются в коммерческое предложение прямо из дела.",
      ],
      [
        "После запуска",
        "Поддержка, обновления и доработки, о которых просили сами юристы по ходу работы.",
      ],
    ],
  },

  cover({ field, lines, colX, rowY, STEP, BAR, REST, INK, HOT }) {
    const bars = [
      [0, 5, 3],
      [1, 1, 2],
      [2, 7, 2],
      [3, 3, 4],
      [5, 1, 3],
      [6, 6, 3],
      [8, 2, 2],
      [8, 7, 2],
      [10, 0, 3],
    ];
    const busy = new Set(
      bars.flatMap(([r, c, n]) => Array.from({ length: n + 1 }, (_, q) => `${r}:${c + q}`)),
    );
    const path = (list, k) =>
      list.map(([r, c, n]) => `M${colX(c + k * 13)} ${rowY(r)}h${n * STEP}`).join("");
    const rest = bars.filter((_, i) => i !== 4);
    return (
      field((c, r) => (busy.has(`${r}:${c % 13}`) ? 0 : REST)) +
      lines(path(rest, 0) + path(bars, 1) + path(bars, 2), INK, BAR) +
      lines(path([bars[4]], 0), HOT, BAR)
    );
  },
};
