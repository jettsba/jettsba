import { layers } from "../data/stack.js";
import { findProject, toolsOfLayer } from "../core/catalog.js";
import { phone, reducedMotion } from "../core/media.js";
import { navigate } from "../core/router.js";
import { rectOf, scale } from "../core/scale.js";
import { THICKNESS } from "../components/slab.js";
import { springStep } from "../effects/spring.js";

// The stack is a pile of slabs, a click takes one out and turns it to the viewer.
// A slab is a flat element turned in 3D without perspective, and only transform and opacity change
// on the move, the graphics card does it alone. All places are counted from the final width of the
// stage, so the panel that opens on the right doesn't push anything

// The next two are the same in stack.css
const TILT = 58;
const TURN_TIME = 640;
// The height of the panel at the bottom of a tablet, the same in layout.css
const SHEET_HEIGHT = 236;

const FLATNESS = Math.cos((TILT * Math.PI) / 180);
// Half of the height of a lying slab, as a share of its side
const HALF_HEIGHT = 0.75 * FLATNESS * Math.SQRT2 * 0.667;
// A slab with its thickness
const FULL_HEIGHT = HALF_HEIGHT * 2 + 0.04;
// The step of the pile, with a smaller one a slab covers the name of the one below
const STEP = 0.3;
const HOLE_INSET = 4;
const FILL = 0.88;
const LIFT = 12;
const LIFT_STIFFNESS = 20;
const INTRO_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

const clamp = (min, value, max) => Math.max(min, Math.min(value, max));
const toPixels = (style, ...names) =>
  names.reduce((sum, name) => sum + parseFloat(style.getPropertyValue(name)), 0);

let hasIntro = true;

export function createScene(root, tool, delay) {
  const find = (selector) => root.querySelector(selector);
  const [bar, body, scene, list, ground, wires] = [
    ".layers-bar",
    ".layers-body",
    ".layers-scene",
    ".layers-list",
    ".layers-ground",
    ".layers-lines",
  ].map(find);
  const stage = root.closest(".stage");
  const device = document.querySelector(".device");
  const profile = document.getElementById("profile");
  const inspector = document.getElementById("inspector");

  // From top to bottom, as in the list
  const items = layers.map(({ id }) => ({
    id,
    slab: find(`.slab[data-layer="${id}"]`),
    row: find(`.layer-row[data-layer="${id}"]`),
    wire: find(`.layers-lines [data-layer="${id}"]`),
    y: 0,
    rowY: 0,
    lift: 0,
    velocity: 0,
    goal: 0,
  }));
  const steps = items.length - 1;

  let opened = tool;
  // The tool whose slab is going back to the pile: its key stays orange until the slab lies down
  let folding = null;
  let turnTimer = 0;
  let hovered = null;
  let geometry = null;

  /* Layout */

  function measureRoom() {
    const stageStyle = getComputedStyle(stage);
    const paddings = toPixels(stageStyle, "padding-left", "padding-right");
    if (phone.matches) {
      const width = stage.clientWidth - paddings;
      root.classList.add("narrow");
      return { width, openWidth: width, height: 0, isNarrow: true, sheet: 0 };
    }

    const deviceStyle = getComputedStyle(device);
    const gap = toPixels(deviceStyle, "padding-left");
    const width = device.clientWidth - gap * 3 - profile.offsetWidth - paddings;
    // On a tablet the panel doesn't take the width, it comes from the bottom
    const sheet = getComputedStyle(inspector).position === "fixed" ? SHEET_HEIGHT : 0;
    const openWidth = sheet ? width : width - toPixels(deviceStyle, "--inspector-width");
    const isNarrow = width < 640;
    // Before the height: in the narrow layout the project keys stand above the pile
    root.classList.toggle("narrow", isNarrow);
    const barHeight = isNarrow ? 0 : bar.offsetHeight + 14;
    const height =
      stage.clientHeight - toPixels(stageStyle, "padding-bottom") - body.offsetTop - barHeight;
    return { width, openWidth, height, isNarrow, sheet };
  }

  // The pile in the narrow layout, the list goes under it
  function placeNarrow({ width }) {
    const side = Math.min((width * 0.9) / Math.SQRT2, 260);
    list.style.cssText = "";
    items.forEach(({ row }) => (row.style.top = ""));
    return { side, step: side * STEP, x: width / 2, top: side * HALF_HEIGHT + 10, listLeft: 0 };
  }

  // The pile, the wires and the list are one block in the middle of the stage. The rows of the list
  // go with the step of the pile, so the wires are straight
  function placeWide({ width, height }) {
    const wireWidth = clamp(40, width * 0.07, 96);
    const listWidth = list.offsetWidth;
    const byWidth = (width - listWidth - wireWidth - 8) / Math.SQRT2;
    const byHeight = (height - 40) / (FULL_HEIGHT + STEP * steps);
    const side = Math.max(150, Math.min(byWidth, byHeight, 460) * FILL);

    const rowHeights = items.map(({ row }) => row.offsetHeight);
    const step = Math.min(
      Math.max(side * 0.34, Math.max(...rowHeights) + 4),
      (height - 40 - side * FULL_HEIGHT) / steps,
    );
    const left = (width - side * Math.SQRT2 - wireWidth - listWidth) / 2;
    const top = (height - side * FULL_HEIGHT - step * steps) / 2 + side * HALF_HEIGHT;
    const listLeft = left + side * Math.SQRT2 + wireWidth;

    scene.style.height = "";
    list.style.left = `${listLeft}px`;
    list.style.top = "0px";
    let naturalTop = 0;
    items.forEach((item, i) => {
      item.rowY = top + step * i;
      item.row.style.top = `${item.rowY - rowHeights[i] / 2 - naturalTop}px`;
      naturalTop += rowHeights[i];
    });
    return { side, step, x: left + side * Math.SQRT1_2, top, listLeft };
  }

  function layout() {
    const room = measureRoom();
    const { width, openWidth, height, isNarrow, sheet } = room;
    root.style.setProperty("--scene-width", `${width}px`);

    // An open slab also takes the place of the project keys, and Back stands above it
    const openHeight = isNarrow
      ? sheet
        ? height - sheet
        : Infinity
      : height + bar.offsetHeight + 14 - sheet;
    const openTop = isNarrow ? 0 : 44;
    const plate = Math.max(
      240,
      Math.min(openWidth * (isNarrow ? 0.98 : 0.86), openHeight - openTop - 34, 580),
    );
    const openX = openWidth / 2;
    const openY =
      isNarrow && !sheet
        ? plate / 2 + 4
        : openTop + Math.max(plate / 2 + 4, (openHeight - openTop) / 2 - 6);

    const { side, step, x, top, listLeft } = isNarrow ? placeNarrow(room) : placeWide(room);
    if (isNarrow) {
      const pileHeight = top + step * steps + side * (HALF_HEIGHT + 0.04) + 18;
      scene.style.height = `${opened ? plate + 26 : pileHeight}px`;
    }

    const slabRight = x + side * (Math.SQRT1_2 - 0.034 * 0.414) + 1;
    const wireLength = listLeft - slabRight + 5;
    geometry = { side, step, x, top, isNarrow, wireLength, lift: Math.min(LIFT, side * 0.04) };

    wires.style.left = `${slabRight - 5}px`;
    wires.style.width = `${Math.max(0, wireLength)}px`;
    root.style.setProperty("--plate", `${plate}px`);
    root.style.setProperty("--fit", side / plate);
    ground.style.transform = `translate(${x}px, ${top + step * steps + side * 0.1}px) scale(${side / 200})`;

    const openIndex = items.findIndex(({ id }) => id === opened?.layer);
    // The top left corner of a slab is the left corner of the lying one, at the height of its middle
    const pinX = -(side / 2 - (side * HOLE_INSET) / 100) * Math.SQRT2;
    items.forEach((item, i) => {
      item.y = top + step * i;
      // The other slabs step aside: the upper ones go up, the lower ones down
      const aside = openIndex < 0 ? 0 : Math.sign(i - openIndex) * side * 0.55;
      item.slab.style.transform =
        i === openIndex
          ? `translate(${openX}px, ${openY}px)`
          : `translate(${x}px, ${item.y + aside}px)`;
      const pin = item.slab.querySelector(".slab-pin");
      if (pin)
        pin.style.cssText = `left: ${pinX - 1.5}px; top: ${4 - step}px; height: ${step - 4}px`;
      drawWire(item);
    });
  }

  function layoutAtOnce() {
    root.classList.add("still");
    layout();
    void root.offsetWidth;
    root.classList.remove("still");
  }

  // From the right corner of a slab to its row in the list
  function drawWire({ wire, y, lift, rowY }) {
    if (geometry.isNarrow) return;
    const [path, dot] = wire.children;
    const start = 5;
    const end = geometry.wireLength - 3;
    path.setAttribute("d", `M${start} ${y - lift}H${start + 16}L${end - 18} ${rowY}H${end}`);
    dot.setAttribute("cx", start);
    dot.setAttribute("cy", y - lift);
  }

  /* Lift of a slab under the cursor or of a chosen project */

  let frame = 0;
  let lastTime = 0;

  function paintLift() {
    items.forEach((item) => {
      item.slab.style.translate = `0 ${-item.lift}px`;
      drawWire(item);
    });
  }

  function updateLift() {
    items.forEach((item) => {
      const isLifted = !opened && item.row.matches(folding ? ".raised" : ".hover, .raised");
      item.goal = isLifted ? geometry.lift : 0;
    });
    if (reducedMotion.matches) {
      items.forEach((item) => (item.lift = item.goal));
      return paintLift();
    }
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tickLift);
  }

  function tickLift(now) {
    const seconds = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    let isMoving = false;
    for (const item of items) {
      const { lift, velocity, goal } = item;
      [item.lift, item.velocity] = springStep(lift, velocity, goal, LIFT_STIFFNESS, seconds);
      if (Math.abs(item.lift - goal) > 0.1 || Math.abs(item.velocity) > 2) isMoving = true;
      else [item.lift, item.velocity] = [goal, 0];
    }
    paintLift();
    frame = isMoving && root.isConnected ? requestAnimationFrame(tickLift) : 0;
  }

  // Before a turn the lift becomes a part of the transform, so the slab starts from where it is now.
  // Otherwise the spring pulls it down while the transition already carries it up
  function mergeLift() {
    const moved = [];
    items.forEach((item) => {
      const goal = !opened && item.row.matches(".raised") ? geometry.lift : 0;
      const rest = goal - item.lift;
      [item.lift, item.velocity, item.goal] = [goal, 0, goal];
      if (Math.abs(rest) < 0.1) return;
      const { transform } = getComputedStyle(item.slab);
      const base = transform === "none" ? "" : transform;
      moved.push([item.slab, `translate(0px, ${rest}px) ${base}`]);
    });
    moved.forEach(([slab, transform]) => {
      slab.style.transitionProperty = "opacity";
      slab.style.transform = transform;
    });
    paintLift();
    void root.offsetWidth;
    moved.forEach(([slab]) => (slab.style.transitionProperty = ""));
  }

  /* Opening and closing */

  function markSlabs() {
    root.classList.toggle("opened", !!opened);
    root.classList.toggle("folding", !opened && !!folding);
    const selected = opened ?? folding;

    items.forEach(({ id, slab }) => {
      const isOpen = id === opened?.layer;
      slab.classList.toggle("on", isOpen);
      slab.classList.toggle("away", !!opened && !isOpen);
      slab.classList.toggle("last", !opened && id === folding?.layer);
      slab.inert = !!opened && !isOpen;
      slab.setAttribute("aria-hidden", !isOpen);
      slab.querySelectorAll(".tool-key").forEach((key) => {
        key.classList.toggle("selected", key.dataset.tool === selected?.id);
      });
      slab.querySelectorAll("a.tool-key").forEach((key) => {
        key.tabIndex = isOpen ? 0 : -1;
        key.setAttribute("aria-current", key.dataset.tool === opened?.id);
      });
    });

    list.inert = !!opened;
    find(".layers-filter").inert = !!opened;
    find(".layers-back").inert = !opened;
  }

  // A click in the middle of the intro: the slabs go on from where they are
  function stopIntro() {
    items
      .flatMap(({ slab }) => slab.getAnimations())
      .filter(({ id }) => id === "intro")
      .forEach((animation) => {
        animation.commitStyles();
        animation.cancel();
      });
  }

  function open(next) {
    const previous = opened;
    const isTurning = !previous !== !next;
    const hasFocus = root.contains(document.activeElement);
    stopIntro();
    opened = next;
    folding = next ? null : previous;

    if (isTurning) {
      mergeLift();
      root.classList.remove("settled");
    }
    if (next) {
      hovered = null;
      root.querySelectorAll(".hover").forEach((element) => element.classList.remove("hover"));
    }
    markSlabs();
    if (previous?.layer !== next?.layer) layout();
    updateLift();

    // Keys on a flying slab don't animate, Safari would repaint all of it in every frame
    clearTimeout(turnTimer);
    turnTimer = setTimeout(() => {
      if (opened) return root.classList.add("settled");
      folding = null;
      markSlabs();
      updateLift();
    }, TURN_TIME);

    if (hasFocus && isTurning)
      find(next ? ".front .tool-key.selected" : `.layers-list [data-tool="${previous.id}"]`)?.focus(
        { preventScroll: true },
      );
  }

  /* Filter by project, a second click on the same key turns it off */

  const projectKeys = root.querySelectorAll("[data-project]");

  function showProject(id) {
    const project = findProject(id);
    const usedTools = layers
      .flatMap((layer) => toolsOfLayer(layer.id))
      .filter(({ name }) => project?.stack.includes(name));
    const isUsed = (layerId) => usedTools.some(({ layer }) => layer === layerId);

    projectKeys.forEach((key) => key.setAttribute("aria-pressed", key.dataset.project === id));
    root.querySelectorAll("[data-tool]").forEach((key) => {
      key.classList.toggle(
        "lit",
        usedTools.some((used) => used.id === key.dataset.tool),
      );
    });
    items.forEach(({ id: layerId, slab, row, wire }) => {
      [slab, row, wire].forEach((element) => {
        element.classList.toggle("dim", !!project && !isUsed(layerId));
        element.classList.toggle("raised", isUsed(layerId));
      });
    });
    updateLift();
  }

  projectKeys.forEach((key) =>
    key.addEventListener("click", () => {
      showProject(key.getAttribute("aria-pressed") === "true" ? null : key.dataset.project);
    }),
  );

  /* Mouse */

  function setHover({ row, slab, wire }, isOn) {
    if (isOn && opened) return;
    [row, slab, wire].forEach((element) => element.classList.toggle("hover", isOn));
    updateLift();
  }

  function hoverSlab(item) {
    if (item === hovered) return;
    if (hovered) setHover(hovered, false);
    hovered = item;
    if (item) setHover(item, true);
  }

  // Looks for a slab by its place at rest. A lifted one leaves the cursor, and at its edge
  // the hover would jump between it and the slab below
  function slabAt({ clientX, clientY }) {
    const box = rectOf(scene);
    const { side, x } = geometry;
    const halfWidth = side * Math.SQRT1_2;
    const thickness = ((side * THICKNESS) / 100) * Math.SQRT2 * FLATNESS;
    const fromCenterX = Math.abs(clientX / scale - box.left - x) / halfWidth;
    const mouseY = clientY / scale - box.top;
    return items.find(({ y }) => {
      const distance = mouseY - y;
      const fromCenterY = distance < 0 ? -distance : Math.max(0, distance - thickness);
      return fromCenterX + fromCenterY / (halfWidth * FLATNESS) <= 0.97;
    });
  }

  scene.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") hoverSlab(opened ? null : slabAt(event));
  });
  scene.addEventListener("pointerleave", () => hoverSlab(null));

  // The lifted slab takes the click. Past the keys it opens its first tool
  scene.addEventListener(
    "click",
    (event) => {
      if (opened) return;
      const item = hovered ?? items.find(({ slab }) => slab.contains(event.target));
      if (!item || (item.slab.contains(event.target) && event.target.closest("[data-go]"))) return;
      event.preventDefault();
      event.stopPropagation();
      navigate(`stack/${toolsOfLayer(item.id)[0].id}`);
    },
    { capture: true },
  );

  items.forEach((item) => {
    item.row.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") setHover(item, true);
    });
    item.row.addEventListener("pointerleave", () => setHover(item, false));
  });

  // A tool in the list lights up its key on the slab
  list.addEventListener("pointerover", (event) => {
    const chip = event.target.closest("[data-tool]");
    if (!chip || opened || event.pointerType !== "mouse") return;
    root
      .querySelectorAll(`[data-tool="${chip.dataset.tool}"]`)
      .forEach((element) => element.classList.add("paired"));
  });
  list.addEventListener("pointerout", () => {
    root.querySelectorAll(".paired").forEach((element) => element.classList.remove("paired"));
  });

  /* Another size of the window, other fonts or lines in the list */

  // The width of the stage is not here, it changes in every frame while the panel is opening
  function readSizes() {
    const { width, openWidth, height, isNarrow, sheet } = measureRoom();
    const listSize = isNarrow ? [] : [list.offsetWidth, list.offsetHeight];
    return [width, openWidth, height, sheet, ...listSize].map(Math.round).join();
  }

  let lastSizes = "";
  const observer = new ResizeObserver(() => {
    if (!root.isConnected || root.closest(".stage-ghost")) return observer.disconnect();
    const sizes = readSizes();
    if (sizes === lastSizes) return;
    lastSizes = sizes;
    layoutAtOnce();
  });

  /* The first show: the pile stands folded and opens upwards, the top slab leads */

  function playIntro() {
    const { side, step, x, top } = geometry;
    items.forEach(({ slab, wire, y }, i) => {
      const foldedY = top + step * steps - (steps - i) * side * 0.055;
      const wait = delay + 60 + i * 45;
      slab.animate(
        { transform: [`translate(${x}px, ${foldedY}px)`, `translate(${x}px, ${y}px)`] },
        { id: "intro", duration: 720, delay: wait, easing: INTRO_EASE, fill: "backwards" },
      );
      wire.animate(
        { opacity: [0, 1] },
        { duration: 240, delay: wait + 460, easing: "ease-out", fill: "backwards" },
      );
    });
  }

  markSlabs();
  layoutAtOnce();
  lastSizes = readSizes();
  [device, profile, stage, bar, list].forEach((element) => observer.observe(element));
  if (hasIntro && !opened && !reducedMotion.matches) playIntro();
  hasIntro = false;

  return { open };
}
