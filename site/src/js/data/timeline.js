export default [
  {
    id: "caviar",
    from: "2026-03",
    to: null,
    track: "work",
    title: { en: "Web developer", ru: "Веб-разработчик" },
    place: { en: "Samara Caviar House LLC", ru: 'ООО "Самарский Икорный Дом"' },
    about: {
      en: "Staff developer. Everything digital in the company is on me: three sites, from design and code to SEO and content.",
      ru: "Штатный разработчик, беру на себя весь диджитал компании: три сайта, от дизайна и кода до SEO и контента.",
    },
    rows: {
      en: [["Employment", "On staff since June, piecework before that"]],
      ru: [["Занятость", "В штате, до июня сдельно"]],
    },
    fact: { value: "3", label: { en: "sites", ru: "сайта" } },
    duties: {
      en: [
        ["Three legacy sites", "Redesigned and rebuilt from scratch."],
        ["Store logic", "Catalog, payment, discount system."],
        ["Speed and SEO", "Catalog in 1.9 s, was 9. SEO on 340+ pages."],
        ["Photos and print", "Catalog photos and printed product labels."],
        ["Results", "+52% online orders, +38% median order."],
      ],
      ru: [
        ["Три легаси сайта", "Нарисованы и собраны заново."],
        ["Логика магазина", "Каталог, оплата, система скидок."],
        ["Скорость и SEO", "Каталог за 1,9 с, было 9. SEO: 340+ страниц."],
        ["Фото и печать", "Фото каталога, этикетки ушли в печать."],
        ["Результаты", "+52% заказов, +38% медианный чек."],
      ],
    },
    stack: ["UMI.CMS", "JavaScript", "HTML", "CSS"],
    project: "caviar",
  },
  {
    id: "rezerv",
    from: "2026-05",
    to: "2026-05",
    track: "work",
    title: { en: "Web developer", ru: "Веб-разработчик" },
    place: { en: "SPK Rezerv LLC", ru: 'ООО СПК "Резерв"' },
    about: {
      en: "The company website, built from scratch.",
      ru: "Разработка сайта компании с нуля.",
    },
    rows: { en: [["Employment", "Project work"]], ru: [["Занятость", "Проектная работа"]] },
    stack: ["JavaScript", "HTML", "CSS"],
  },
  {
    id: "statitsa",
    from: "2025-11",
    to: "2026-03",
    track: "work",
    title: { en: "Frontend developer", ru: "Фронтенд-разработчик" },
    place: { en: "Statitsa LLC", ru: 'ООО "Статица"' },
    about: {
      en: "The frontend of an internal system for lawyers, in React and TypeScript.",
      ru: "Фронтенд внутренней системы для юристов на React и TypeScript.",
    },
    rows: { en: [["Employment", "Project work"]], ru: [["Занятость", "Проектная работа"]] },
    fact: { value: "2", label: { en: "in the team", ru: "в команде" } },
    duties: {
      en: [
        ["Whole frontend", "Account area, search with filters, results and forms."],
        [
          "Work with the API",
          "The second developer made the server, I made everything on top of it.",
        ],
        ["Support", "Updates and small features after the launch."],
      ],
      ru: [
        ["Весь фронтенд", "Личный кабинет, поиск с фильтрами, выдача и формы."],
        ["Работа с API", "Второй разработчик делал сервер, я все, что поверх него."],
        ["Поддержка", "Обновления и небольшие доработки после запуска."],
      ],
    },
    stack: ["TypeScript", "React", "Vite", "REST API", "HTML", "CSS", "Git"],
    project: "casefiles",
  },
  {
    id: "degree",
    from: "2021-09",
    to: "2025-06",
    track: "study",
    title: { en: "Bachelor's degree", ru: "Бакалавриат" },
    place: { en: "SPbSUT", ru: "СПбГУТ" },
    about: {
      en: "Infocommunication technologies and communication systems.",
      ru: "Инфокоммуникационные технологии и системы связи.",
    },
    rows: {
      en: [
        ["University", "Bonch-Bruevich Saint Petersburg State University of Telecommunications"],
        ["Field", "Infocommunication technologies and communication systems"],
        ["Degree", "Bachelor"],
        ["Period", "Sep 2021 → Jun 2025"],
      ],
      ru: [
        [
          "Вуз",
          "Санкт-Петербургский государственный университет телекоммуникаций им. М. А. Бонч-Бруевича",
        ],
        ["Направление", "Инфокоммуникационные технологии и системы связи"],
        ["Степень", "Бакалавр"],
        ["Период", "Сен 2021 → Июн 2025"],
      ],
    },
  },
];
