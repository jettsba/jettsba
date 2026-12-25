import { findProject } from "./catalog.js";
import { readSaved, save } from "./storage.js";

const HOUR = 60 * 60 * 1000;
const voidRoom = findProject("void");
const VOID_NUMBERS = ["people", "rooms", "talkHours", "direct", "relay", "failed"];
const github = voidRoom.links.find((link) => link.stars);
const withCommas = (number) => number.toLocaleString("en-US");

const sources = [
  {
    name: "void-stats",
    url: "https://void-room.space/api/public-stats",
    read: (json) => Object.fromEntries(VOID_NUMBERS.map((name) => [name, json[name]])),
    apply({ people, rooms, talkHours, direct, relay, failed }, savedAt) {
      [people, rooms, talkHours].forEach((number, i) => {
        voidRoom.stats[i].value = withCommas(number);
      });
      [direct, relay, failed].forEach((share, i) => {
        voidRoom.connectivity[i].value = share;
      });
      voidRoom.connected = `${direct + relay}%`;
      voidRoom.statsDate = savedAt;
    },
  },
  {
    name: "void-stars",
    url: "https://api.github.com/repos/jettsba/void",
    read: (json) => ({ stars: json.stargazers_count }),
    apply({ stars }) {
      github.stars = stars;
    },
  },
];

const isValid = (data) => Object.values(data).every(Number.isFinite);

async function refresh({ name, url, read, apply }) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = read(await response.json());
    if (!isValid(data)) throw new Error("unexpected response");
    const savedAt = Date.now();
    save(name, { data, savedAt });
    apply(data, savedAt);
    dispatchEvent(new Event(name));
  } catch (error) {
    console.warn(`${name}: keeping the last known numbers,`, error.message);
  }
}

// The last known numbers are shown at once, the fresh ones come in the background once an hour
export function startLiveData() {
  for (const source of sources) {
    const saved = readSaved(source.name);
    if (saved) source.apply(saved.data, saved.savedAt);
    if (!saved || Date.now() - saved.savedAt > HOUR) refresh(source);
    setInterval(refresh, HOUR, source);
  }
}
