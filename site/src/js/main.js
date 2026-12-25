import { startLiveData } from "./core/live-data.js";
import { startRouter } from "./core/router.js";
import { startScale } from "./core/scale.js";
import { startDial } from "./components/dial.js";
import { startPreloading } from "./components/gallery.js";
import { startKeys } from "./components/keys.js";
import { lcdHtml, startLcdLine } from "./components/lcd.js";
import { menuHtml } from "./components/menu.js";
import { contactsHtml, profileHtml, startContactHints } from "./components/profile.js";
import { startScrollbar } from "./components/scrollbar.js";
import { nameAreas, startLanguageKeys } from "./language.js";
import { startNavigation } from "./navigation.js";
import { startRender } from "./render.js";

const POWER_TIME = 1200;

document.getElementById("profile").innerHTML =
  `${lcdHtml}<div class="profile-body">${profileHtml()}</div>`;
document.getElementById("menu").innerHTML = menuHtml();
document.getElementById("contacts").innerHTML = contactsHtml();
nameAreas();

startScale();
startLiveData();
startRouter();
startDial();
startRender();

startNavigation();
startLanguageKeys();
startContactHints();
startKeys();
startPreloading();
startScrollbar();
startLcdLine();

// The panels light up one after another, as if the device has just been turned on
document.body.classList.add("power");
setTimeout(() => document.body.classList.remove("power"), POWER_TIME);
