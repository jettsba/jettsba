export default {
  id: "void",
  icon: "icon.svg",
  title: "Void",
  tagline: { en: "P2P voice rooms in the browser", ru: "Голосовые P2P-комнаты в браузере" },
  kind: "pet",
  get note() {
    const people = this.stats[0].value;
    return { en: `${people} users`, ru: `${people.replace(",", "\u00a0")} пользователей` };
  },

  from: "2026-02",
  to: null,
  role: { en: "Solo project", ru: "Делаю один" },
  scope: {
    en: ["Design", "Frontend", "Server, deploy", "Desktop apps"],
    ru: ["Дизайн", "Фронтенд", "Сервер, деплой", "Десктоп"],
  },
  stack: ["JavaScript", "HTML", "CSS", "WebRTC", "STUN / TURN", "Docker", "Linux VPS", "Git"],
  also: ["Node.js", "WebSocket", "Tauri"],
  links: [
    {
      label: { en: "Open the app", ru: "Открыть приложение" },
      href: "https://app.void-room.space",
    },
    { label: { en: "Website", ru: "Сайт" }, href: "https://void-room.space/en" },
    { label: "GitHub", stars: 17, href: "https://github.com/jettsba/void" },
    {
      label: { en: "Habr article", ru: "Статья на Хабре" },
      href: "https://habr.com/ru/articles/1056888/",
    },
  ],

  shotsByLang: true,
  shots: [
    { id: "room", label: { en: "Room", ru: "Комната" } },
    { id: "chat", label: { en: "Chat", ru: "Чат" } },
    { id: "screen", label: { en: "Screen", ru: "Экран" } },
    { id: "cameras", label: { en: "Cameras", ru: "Камеры" } },
    { id: "friends", label: { en: "Friends", ru: "Друзья" } },
    { id: "security", label: { en: "Security code", ru: "Код безопасности" } },
    { id: "phone", label: { en: "Phone", ru: "Телефон" }, phones: 3 },
  ],

  stats: [
    { value: "1,426", label: { en: "people", ru: "человек" } },
    { value: "2,959", label: { en: "rooms opened", ru: "комнат открыто" } },
    { value: "3,378", unit: { en: "h", ru: "ч" }, label: { en: "of talk", ru: "разговоров" } },
  ],
  statsDate: "2026-12-24",
  connected: "98%",
  connectivity: [
    { value: 61, label: { en: "direct", ru: "напрямую" } },
    { value: 37, label: { en: "relay", ru: "через сервер" } },
    { value: 2, label: { en: "failed", ru: "не вышло" } },
  ],

  lead: {
    en: "A voice service where the server takes no part in the conversation. It only helps the browsers find each other, then the sound goes straight between people over WebRTC. Chat with file sharing, screen sharing and camera use the same direct channel.",
    ru: "Сервис голосовой связи, в котором сервер не участвует в разговоре, а только помогает браузерам соединиться друг с другом - дальше звук идет между людьми напрямую по WebRTC. Чат с отправкой файлов, демонстрация экрана и видеокамера работают по тому же прямому каналу.",
  },
  points: {
    en: [
      [
        "Connection",
        "Full mesh for up to 10 people, perfect negotiation, automatic ICE restarts. When a network blocks the direct path, the call goes through my own TURN server.",
      ],
      [
        "Recovery",
        "A watchdog finds people who look connected but carry no sound, and reconnects them. A room survives a restart of the server.",
      ],
      [
        "Friends without accounts or a database",
        "There is no database, so your identity is a pair of cryptographic keys created on your device. The server shows who is online by anonymous tokens and never learns who is friends with whom.",
      ],
      [
        "Security code",
        "Five symbols built on commit-reveal, as in ZRTP. If everyone in the room sees the same ones, the connection is protected and nobody sits in the middle.",
      ],
      [
        "Desktop apps",
        "Windows and macOS on Tauri: signed auto-updates, global hotkeys, native capture of screen audio.",
      ],
      [
        "Tests",
        "101 unit tests stand before every deploy, and a separate set makes real calls between two browsers.",
      ],
    ],
    ru: [
      [
        "Соединение",
        "Full mesh до 10 человек, perfect negotiation, автоматический перезапуск ICE. Если сеть не пускает напрямую, звонок идет через собственный TURN-сервер.",
      ],
      [
        "Восстановление",
        "Отдельный сторож находит тех, кто вроде бы подключен, но звука не дает, и соединяет заново. Комната переживает перезапуск сервера.",
      ],
      [
        "Друзья без аккаунтов и базы",
        "Базы данных нет, поэтому личность это пара криптографических ключей, которая создается на устройстве. Сервер по анонимным токенам показывает, кто в сети, и не знает, кто с кем дружит.",
      ],
      [
        "Код безопасности",
        "Состоит из пяти символов и основан на commit-reveal, как и в ZRTP. Если у всех в комнате он совпадает, соединение защищено и посередине никого нет.",
      ],
      [
        "Десктоп",
        "Windows и macOS на Tauri: подписанные автообновления, глобальные горячие клавиши, нативный захват звука с экрана.",
      ],
      [
        "Тесты",
        "101 юнит-тест стоит перед каждым деплоем, отдельный набор делает настоящие звонки между двумя браузерами.",
      ],
    ],
  },

  cover({ field, lines, dot, colX, rowY, CX, BAR, REST, INK, HOT }) {
    const R = Array.from({ length: 16 }, (_, i) => 37.5 + i * 12);
    const arc = (r) => {
      const a = Math.min(Math.asin(30 / r), Math.acos((1.5 - CX) / r));
      const x = (CX + r * Math.cos(a)).toFixed(2);
      const dy = r * Math.sin(a);
      return `M${x} ${(50 - dy).toFixed(2)}A${r} ${r} 0 0 1 ${x} ${(50 + dy).toFixed(2)}`;
    };
    const near = (c, r) =>
      R.some((q) => Math.abs(Math.hypot(colX(c) - CX, rowY(r) - 50) - q) < 3.4);
    return (
      field((c, r) => (near(c, r) ? 0 : REST)) +
      lines(R.map(arc).join(""), INK, BAR) +
      dot(CX + R[1], 50, 3.8, HOT)
    );
  },
};
