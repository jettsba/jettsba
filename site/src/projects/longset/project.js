export default {
  id: "longset",
  icon: "icon.svg",
  title: "Longset",
  tagline: {
    en: "Native macOS player for mixes on YouTube",
    ru: "Нативный плеер для миксов с YouTube на macOS",
  },
  kind: "pet",
  note: { en: "SwiftUI over WebKit, no API keys", ru: "SwiftUI поверх WebKit, без ключей API" },

  from: "2026-12",
  to: null,
  role: { en: "Solo project", ru: "Делаю один" },
  scope: { en: ["Design", "macOS app", "Releases"], ru: ["Дизайн", "Приложение", "Релизы"] },
  stack: ["Swift", "WebKit", "JavaScript", "Git"],
  also: ["SwiftUI"],
  links: [
    {
      label: { en: "Download for macOS", ru: "Скачать для macOS" },
      href: "https://github.com/jettsba/Longset/releases/latest",
    },
    { label: "GitHub", href: "https://github.com/jettsba/Longset" },
  ],

  shotsByLang: true,
  shots: [
    { id: "player", label: { en: "Player", ru: "Плеер" } },
    { id: "sizes", label: { en: "Adaptive layout", ru: "Адаптивность" } },
    { id: "panels", label: { en: "Panels", ru: "Панели" } },
  ],
  stats: [],

  lead: {
    en: "A native player on top of an ordinary YouTube page. WebKit plays the video, a small JS script connects the page to the app, and SwiftUI draws the interface.",
    ru: "Нативный плеер поверх обычной страницы YouTube. Видео играет WebKit, небольшой скрипт на JS связывает страницу с приложением, а SwiftUI отрисовывает интерфейс.",
  },
  points: {
    en: [
      [
        "Bridge to the page",
        "The script hides everything except the video, reports what is playing and passes commands back. There are no API keys, and the video itself is not downloaded.",
      ],
      [
        "Tracklists",
        "The app reads timestamps from the description and cuts an hour-long mix into tracks, switching between them works as in a normal player.",
      ],
      [
        "Adaptive layout",
        "The player rearranges itself to fit the window: upright, wide, a tile and two strips.",
      ],
      [
        "Part of the system",
        "Media keys, global hotkeys and Control Center all work as they should.",
      ],
    ],
    ru: [
      [
        "Мост со страницей",
        "Скрипт прячет все, кроме видео, сообщает, что играет, и передает команды обратно. API-ключей нет, само видео не скачивается.",
      ],
      [
        "Треклисты",
        "Приложение читает таймкоды из описания и режет часовой микс на треки, переключение работает как в обычном плеере.",
      ],
      [
        "Адаптивность",
        "Плеер гибко перестраивает лейаут под размер окна: вертикальный, широкий, плитка и две полоски.",
      ],
      [
        "Часть системы",
        "Корректно поддерживаются медиаклавиши, глобальные хоткеи и отображение в Пункте управления.",
      ],
    ],
  },

  cover({ field, lines, range, colX, STEP, BAR, REST, COLS, INK, HOT }) {
    const L = [3, 1, 5, 2, 4, 3, 1, 0, 2, 3, 5, 4, 2, 3, 1, 0, 2, 4, 3];
    const at = (c) => L[c % L.length];
    const col = (c) => `M${colX(c)} ${50 - at(c) * STEP}v${at(c) * 2 * STEP}`;
    return (
      field((c, r) => (at(c) && Math.abs(r - 5) <= at(c) ? 0 : REST)) +
      lines(
        range(COLS, (c) => (c === 2 || !at(c) ? "" : col(c))),
        INK,
        BAR,
      ) +
      lines(col(2), HOT, BAR)
    );
  },
};
