export default {
  id: "security",
  icon: "icon.svg",
  title: "Web security",
  tagline: {
    en: "Independent research and an AI pentest system",
    ru: "Независимые исследования и система ИИ-пентеста",
  },
  kind: "bounty",
  note: { en: "Top 250 on Standoff 365 in 2026", ru: "Топ 250 на Standoff 365 за 2026 год" },

  from: "2026-07",
  to: "2026-12",
  role: { en: "Independent researcher", ru: "Независимый исследователь" },
  scope: {
    en: ["Web research", "Reports", "Agent orchestration", "Panel"],
    ru: ["Исследование веба", "Отчеты", "Оркестрация агентов", "Панель"],
  },
  stack: ["HTTP", "JavaScript", "HTML", "CSS", "REST API", "Docker", "Linux VPS", "Git"],
  also: ["Web pentesting", "Go", "SQLite"],
  links: [
    {
      label: { en: "Standoff 365 ranking", ru: "Рейтинг Standoff 365" },
      href: "https://standoff365.com/ratings?sort=bug_bounty_asc&period=year_2026&page=31",
    },
  ],

  shotsByLang: true,
  shots: [
    { id: "graph", label: { en: "Attack path", ru: "Путь атаки" } },
    { id: "run", label: { en: "Agent run", ru: "Прогон" } },
    { id: "sessions", label: { en: "Sessions", ru: "Сессии" } },
    { id: "operator", label: { en: "Operator", ru: "Оператор" } },
    { id: "findings", label: { en: "Findings", ru: "Находки" } },
    { id: "cvp", label: { en: "CVP", ru: "CVP" } },
  ],
  stats: [
    { value: "232", label: { en: "place in 2026", ru: "место за 2026 год" } },
    { value: "8,700", label: { en: "points", ru: "баллов" } },
    { value: "6", label: { en: "accepted reports", ru: "принятых отчетов" } },
  ],

  lead: {
    en: "I look for vulnerabilities in live services of large companies. I made the top 250 on Standoff 365 in 2026 and I am a member of Anthropic's Cyber Verification Program. For this work I built my own AI pentest system: agents map the target, test hypotheses and collect proof. I set the direction, check every finding and write the report.",
    ru: "Ищу уязвимости в живых сервисах крупных компаний, вошел в топ-250 платформы Standoff 365 за 2026 год и являюсь участником Anthropic Cyber Verification Program. Специально под эту работу собрал свою систему ИИ-пентеста: агенты строят карту цели, проверяют гипотезы и складывают доказательства. Я задаю направление, проверяю каждую находку и формирую отчет.",
  },
  points: {
    en: [
      [
        "What I look for",
        "Access to someone else's data, account takeover, SSRF, XSS. Among the accepted reports: access to other users' data by a swapped identifier (IDOR), path traversal, an open redirect in the sign-in flow and a leak of user identifiers through postMessage.",
      ],
      [
        "Orchestration",
        "The system works like an orchestra: a lead agent hands the work to narrow ones for recon, testing and verification. A run does not end while there are unchecked hypotheses on the board.",
      ],
      [
        "Second opinion",
        "A finding counts as confirmed only after a separate agent has repeated it from scratch. This cuts off most of the false ones, and whatever gets past the critic I then check myself.",
      ],
      [
        "Autonomy",
        "A run goes on for hours without me. The system keeps two accounts signed in and renews tokens and cookies before they expire.",
      ],
      [
        "Human in the loop",
        "A captcha or a sign-in code is beyond an agent, so it puts a request in the queue: why, what to do, what to send back. I connect to its remote browser through a bridge and do the step, the rest of the run doesn't wait.",
      ],
      [
        "How it is made",
        "A Go server, SQLite and a panel in plain JavaScript. The system is built on a fork of CyberStrikeAI, with more than 200 of my commits and 80 test files on top.",
      ],
    ],
    ru: [
      [
        "Что ищу",
        "Доступ к чужим данным, захват аккаунта, SSRF, XSS. Среди принятых отчетов: доступ к чужим данным через подмену идентификатора (IDOR), path traversal, открытый редирект на входе и утечка идентификаторов пользователя через postMessage.",
      ],
      [
        "Оркестрация",
        "Система построена по модели оркестра, где главный агент раздает работу узким: разведка, проверка и подтверждение. Прогон не заканчивается, пока на доске есть непроверенные гипотезы.",
      ],
      [
        "Второе мнение",
        "Находка считается подтвержденной, только когда отдельный агент повторил ее с нуля. Так удается сильно срезать количество ложных, а то, что прошло критика, я затем проверяю сам.",
      ],
      [
        "Автономность",
        "Прогон часами идет без моего участия. Система держит два аккаунта в сети и продлевает токены и куки до того, как они истекут.",
      ],
      [
        "Человек в процессе",
        "Капчу или код авторизации агент сам не пройдет, поэтому ставит запрос в очередь: зачем, что сделать, что прислать в ответ. Я подключаюсь к его удаленному браузеру через мост и делаю этот шаг, остальная работа при этом не стоит.",
      ],
      [
        "Как сделано",
        "Сервер на Go, SQLite и панель на чистом JavaScript. Система построена на форке CyberStrikeAI, поверх него больше 200 моих коммитов и 80 файлов с тестами.",
      ],
    ],
  },

  cover({ field, lines, colX, rowY, HOT }) {
    const x = colX(3);
    const y = rowY(4);
    return (
      field(() => 1.5) +
      `<g class="right-only"><circle cx="${x}" cy="${y}" r="10.3" fill="var(--paper)"/>
        <circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${HOT}" stroke-width="1.8"/>
        ${lines(`M${x} ${y - 9}v4M${x} ${y + 5}v4M${x - 9} ${y}h4M${x + 5} ${y}h4`, HOT, 1.8)}</g>`
    );
  },
};
