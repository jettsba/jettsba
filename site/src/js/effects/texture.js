// Draws a texture once and hands it to CSS as a variable. Safari repaints the same pattern made of
// gradients on the processor in every frame, a picture costs it nothing
export function setTexture(variable, { width, height, density, draw }) {
  const canvas = document.createElement("canvas");
  canvas.width = width * density;
  canvas.height = height * density;
  const context = canvas.getContext("2d");
  context.scale(density, density);
  draw(context);
  document.documentElement.style.setProperty(variable, `url(${canvas.toDataURL()})`);
}
