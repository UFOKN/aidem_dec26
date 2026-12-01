// The loading screen (#loading in each page's markup, styled in brand.css)
// stays until the map has drawn its first view and the fonts are in.
const LIMIT = 10000; // ms: show the page even if the map is still busy

export async function reveal(map) {
  const screen = document.getElementById("loading");
  if (!screen) return;
  const drawn = new Promise((r) => {
    map.once("idle", r);
    map.triggerRepaint();
  });
  await Promise.race([Promise.all([drawn, document.fonts.ready]), new Promise((r) => setTimeout(r, LIMIT))]);
  screen.classList.add("done");
  setTimeout(() => screen.remove(), 500);
}
