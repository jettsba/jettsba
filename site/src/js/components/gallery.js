import projects from "../data/projects.js";
import { createElement, escapeHtml } from "../core/html.js";
import { lang, say, word } from "../core/i18n.js";
import { reducedMotion } from "../core/media.js";
import { coverHtml } from "./cover.js";
import { openLightbox } from "./lightbox.js";

/* Markup */

// A shot is one wide picture or a row of phones, files are projects/<id>/shots/<shot>[-n][.before][.lang].webp
function shotHtml(project, shot, isFirst) {
  const suffix = project.shotsByLang ? `.${lang}` : "";
  const image = (name, alt, className = "") =>
    `<img class="${className}" src="/projects/${project.id}/shots/${name}${suffix}.webp" alt="${escapeHtml(alt)}" decoding="async" ${isFirst ? "" : 'loading="lazy"'}>`;
  const pair = (name, alt) =>
    image(name, alt) +
    (shot.before
      ? image(`${name}.before`, `${alt}, ${word("before").toLowerCase()}`, "before")
      : "");

  const title = `${say(project.title)}, ${say(shot.label)}`;
  const beforeKey = shot.before
    ? `<button class="key gallery-before" aria-pressed="false" tabindex="${isFirst ? 0 : -1}">${word("before")}</button>`
    : "";
  if (!shot.phones) return `<div class="shot">${pair(shot.id, title)}${beforeKey}</div>`;

  const phones = Array.from(
    { length: shot.phones },
    (_, i) => `<span class="phone">${pair(`${shot.id}-${i + 1}`, `${title} ${i + 1}`)}</span>`,
  );
  return `<div class="shot phones" style="--count: ${shot.phones}">${phones.join("")}${beforeKey}</div>`;
}

export function galleryHtml(project) {
  const { shots } = project;
  if (!shots)
    return `<div class="gallery-empty">${coverHtml(project)}<p class="mono">${escapeHtml(say(project.nda))}</p></div>`;

  const sideKey = (step, sign, label) =>
    `<button class="key gallery-side" data-step="${step}" aria-label="${label}">${sign}</button>`;
  const shotKey = (shot, i) =>
    `<button class="key" data-shot="${i}" aria-pressed="${i === 0}">${escapeHtml(say(shot.label))}</button>`;
  return `
    <section class="gallery ${shots.every((shot) => shot.phones) ? "tall" : ""}" aria-label="${word("screens")}">
      <div class="gallery-view">
        <div class="gallery-strip" tabindex="0">${shots.map((shot, i) => shotHtml(project, shot, i === 0)).join("")}</div>
        ${sideKey(-1, "◀", word("previousScreen"))}
        ${sideKey(1, "▶", word("nextScreen"))}
      </div>
      <div class="gallery-foot">
        <div class="gallery-keys">${shots.map(shotKey).join("")}</div>
      </div>
    </section>`;
}

/* Preloading */

const preloaded = new Map();

export async function preloadFirstShot(project) {
  const key = project.id + lang;
  if (!project.shots || preloaded.has(key)) return;
  const shot = createElement(shotHtml(project, project.shots[0], true));
  const images = [...shot.querySelectorAll("img:not(.before)")].map((image) => {
    const copy = new Image();
    copy.src = image.src;
    return copy;
  });
  preloaded.set(key, images);
  await Promise.allSettled(images.map((image) => image.decode()));
}

export function startPreloading() {
  const preload = (event) => {
    const path = event.target.closest?.('[data-go^="work/"]')?.dataset.go;
    const project = path && projects.find(({ id }) => path === `work/${id}`);
    if (project) preloadFirstShot(project);
  };
  for (const type of ["pointerover", "pointerdown", "focusin"])
    document.addEventListener(type, preload, { passive: true });
}

/* Gallery */

export function mountGallery(root, project) {
  const gallery = root.querySelector(".gallery");
  if (!gallery) return;

  const strip = gallery.querySelector(".gallery-strip");
  const keys = [...gallery.querySelectorAll("[data-shot]")];
  const slides = [...strip.children];
  const count = slides.length;
  let current = 0;

  // The strip has no ends: a copy of the last slide stands before the first one,
  // and a copy of the first one after the last
  const copyOf = (slide) => {
    const copy = slide.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("button").forEach((button) => (button.tabIndex = -1));
    return copy;
  };
  const allSlides = [copyOf(slides.at(-1)), ...slides, copyOf(slides[0])];
  strip.replaceChildren(...allSlides);
  const lap = () => allSlides.at(-1).offsetLeft - slides[0].offsetLeft;

  function markCurrent(index) {
    current = index;
    keys.forEach((key, i) => key.setAttribute("aria-pressed", i === index));
    slides.forEach((slide, i) =>
      slide
        .querySelectorAll("button")
        .forEach((button) => (button.tabIndex = i === index ? 0 : -1)),
    );
    const key = keys[index];
    const row = key.parentElement;
    const left = key.offsetLeft - row.offsetLeft - (row.clientWidth - key.offsetWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }

  /* Moving the strip */

  // A row of phones may be wider than the screen, then its first phone goes to the middle
  function scrollOf(slide) {
    const isWide = slide.offsetWidth > strip.clientWidth + 4;
    const target = isWide ? slide.querySelector(".phone") : slide;
    const left = slide.offsetLeft + (isWide ? target.offsetLeft : 0);
    return left + (target.offsetWidth - strip.clientWidth) / 2;
  }

  // Snapping is off while the strip is moved from here, otherwise the browser pulls it its own way
  let goal = null;
  let isTouched = false;
  let stopTimer = 0;

  function moveTo(left, behavior) {
    goal = { left, until: performance.now() + 1500 };
    strip.style.scrollSnapType = "none";
    strip.scrollTo({ left, behavior });
    waitForStop();
  }

  function waitForStop() {
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => {
      const isMoving =
        goal && Math.abs(strip.scrollLeft - goal.left) > 2 && performance.now() < goal.until;
      if (isTouched || isMoving) return waitForStop();
      goal = null;
      leaveCopy();
      strip.style.scrollSnapType = "";
      const middle = strip.scrollLeft + strip.clientWidth / 2;
      const index = slides.findLastIndex((slide) => slide.offsetLeft <= middle);
      if (index >= 0 && index !== current) markCurrent(index);
    }, 90);
  }

  // Steps from a copy to the real slide one lap away, it looks the same
  function leaveCopy() {
    const middle = strip.scrollLeft + strip.clientWidth / 2;
    const laps = middle < slides[0].offsetLeft ? 1 : middle >= allSlides.at(-1).offsetLeft ? -1 : 0;
    if (laps) strip.scrollTo({ left: strip.scrollLeft + laps * lap(), behavior: "instant" });
  }

  // A neighbour slides in, a far slide is just switched
  function show(index) {
    const next = (index + count) % count;
    if (next === current) return;
    let step = next - current;
    if (Math.abs(step) === count - 1 && count > 2) step = -Math.sign(step);

    if (Math.abs(step) === 1 && !reducedMotion.matches) {
      const offset = strip.scrollLeft - scrollOf(slides[current]);
      if (Math.abs(offset) > lap() / 2)
        moveTo(strip.scrollLeft - Math.sign(offset) * lap(), "instant");
      moveTo(scrollOf(allSlides[current + 1 + step]), "smooth");
    } else {
      moveTo(scrollOf(slides[next]), "instant");
      if (!reducedMotion.matches)
        strip.animate({ opacity: [0.2, 1] }, { duration: 260, easing: "ease-out" });
    }
    markCurrent(next);
  }

  function showBefore(isOn) {
    gallery.classList.toggle("show-before", isOn);
    strip
      .querySelectorAll(".gallery-before")
      .forEach((key) => key.setAttribute("aria-pressed", isOn));
  }

  /* Full screen */

  // On a narrow screen a row of phones is opened one by one
  function open(source, { byKeyboard = false } = {}) {
    const list = slides.flatMap((slide, index) => {
      const isSplit = innerWidth < 768 && slide.matches(".phones");
      const parts = isSplit ? [...slide.querySelectorAll(".phone")] : [slide];
      return parts.map((part) => ({ index, part, isSplit }));
    });

    openLightbox({
      slides: list.map(({ index, part, isSplit }) => ({
        label: say(project.shots[index].label),
        hasBefore: project.shots[index].before,
        createShot() {
          const copy = part.cloneNode(true);
          copy.querySelector(".gallery-before")?.remove();
          if (!isSplit) return copy;
          const shot = createElement('<div class="shot phones" style="--count: 1"></div>');
          shot.append(copy);
          return shot;
        },
      })),
      index: list.findIndex(({ part }) => part.contains(source) || source.contains(part)),
      placeOf: (i) => list[i].part,
      onMove(i) {
        const { index } = list[i];
        if (index === current) return;
        moveTo(scrollOf(slides[index]), "instant");
        markCurrent(index);
      },
      isBefore: gallery.classList.contains("show-before"),
      onBefore: showBefore,
      onClose: () => strip.focus({ preventScroll: true, focusVisible: byKeyboard }),
    });
  }

  /* Events */

  strip.addEventListener("scroll", waitForStop, { passive: true });
  strip.addEventListener("wheel", () => (goal = null), { passive: true });
  strip.addEventListener(
    "touchstart",
    () => {
      isTouched = true;
      goal = null;
    },
    { passive: true },
  );
  for (const type of ["touchend", "touchcancel"])
    strip.addEventListener(type, () => (isTouched = false), { passive: true });

  strip.addEventListener("click", (event) => {
    if (event.target.closest(".gallery-before"))
      return showBefore(!gallery.classList.contains("show-before"));
    const shot = event.target.closest(".shot");
    if (!shot) return;
    const isCopy = !slides.includes(shot);
    open(isCopy ? slides[current] : (event.target.closest(".phone") ?? shot));
  });

  keys.forEach((key, i) => key.addEventListener("click", () => show(i)));
  gallery
    .querySelectorAll("[data-step]")
    .forEach((key) => key.addEventListener("click", () => show(current + +key.dataset.step)));

  // Here the arrows turn the slides, everywhere else on the page they turn the projects
  gallery.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      event.stopPropagation();
      show(current + step);
    } else if (event.key === "Enter" && event.target === strip) {
      event.preventDefault();
      open(slides[current], { byKeyboard: true });
    }
  });

  // The same slide stays in the middle when the width changes
  let width = 0;
  new ResizeObserver(() => {
    if (strip.clientWidth === width) return;
    width = strip.clientWidth;
    strip.scrollTo({ left: scrollOf(slides[current]), behavior: "instant" });
  }).observe(strip);

  // The rest is loaded when the first slide is on the screen and the page has stopped moving
  const loadRest = () =>
    setTimeout(() => {
      gallery.querySelectorAll('img[loading="lazy"]').forEach((image) => (image.loading = "eager"));
    }, 700);
  const firstImage = slides[0].querySelector("img");
  if (firstImage.complete) loadRest();
  else firstImage.addEventListener("load", loadRest, { once: true });
}

/* Albums, sets of pictures behind a word in the text */

export function mountAlbums(root, project) {
  root.addEventListener("click", (event) => {
    const name = event.target.closest("[data-album]")?.dataset.album;
    if (!name) return;
    openLightbox({
      slides: project.albums[name].map(({ id, label }) => ({
        label: say(label),
        createShot: () =>
          createElement(
            `<div class="shot"><img src="/projects/${project.id}/${name}/${id}.webp" alt="${escapeHtml(say(label))}"></div>`,
          ),
      })),
    });
  });
}
