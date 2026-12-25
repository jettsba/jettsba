export const layers = [
  { id: "ui", label: { en: "Interface", ru: "Интерфейс" } },
  { id: "logic", label: { en: "Logic", ru: "Логика" } },
  { id: "net", label: { en: "Network", ru: "Сеть" } },
  { id: "server", label: { en: "Server", ru: "Сервер" } },
];

export const tools = [
  { id: "typescript", name: "TypeScript", layer: "logic", daily: true },
  { id: "javascript", name: "JavaScript", layer: "logic", daily: true },
  { id: "html", name: "HTML", layer: "ui", daily: true },
  { id: "css", name: "CSS", layer: "ui", daily: true },
  { id: "react", name: "React", layer: "ui", daily: true },
  { id: "vite", name: "Vite", layer: "logic" },
  { id: "umi", name: "UMI.CMS", layer: "ui" },
  { id: "swift", name: "Swift", layer: "ui" },
  { id: "webkit", name: "WebKit", layer: "ui" },
  { id: "webrtc", name: "WebRTC", layer: "net" },
  { id: "stun", name: "STUN / TURN", layer: "net" },
  { id: "rest", name: "REST API", layer: "net" },
  { id: "http", name: "HTTP", layer: "net" },
  { id: "docker", name: "Docker", layer: "server" },
  { id: "linux", name: "Linux VPS", layer: "server" },
  { id: "git", name: "Git", layer: "server" },
];
