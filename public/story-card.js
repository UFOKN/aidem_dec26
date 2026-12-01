// The story card on both pages (markup in each page, styles in story-card.css).
//
//   const card = storyCard(document.querySelector(".card"));
//   card.change(() => { ... });  // edit the card; the change animates

const FADE_OUT = 160, FADE_IN = 250, RESIZE = 300; // ms; the new text comes in as the card finds its size
const still = matchMedia("(prefers-reduced-motion: reduce)");

export function storyCard(card) {
  // Minimize: the card shrinks to a "Guided tour" button that opens it again
  card.querySelector(".minimize").addEventListener("click", () => card.classList.add("min"));
  card.querySelector(".restore").addEventListener("click", () => card.classList.remove("min"));

  // What changes crossfades in place while the card takes its new height.
  // Nothing slides, and what stays the same stays put.
  function change(fn) {
    for (const el of card.querySelectorAll(".ghost")) el.remove();
    for (const el of [card, ...card.children]) for (const a of el.getAnimations()) if (a.id === "change") a.cancel();
    const from = card.offsetHeight;
    const head = card.querySelector(".head"), nav = card.querySelector("nav"), navHtml = nav.innerHTML;
    // The old text where it is, held from the card's bottom (which stays put)
    const parts = [".content"].map((s) => {
      const el = card.querySelector(s);
      if (!el.offsetHeight) return { el, html: el.innerHTML };
      const ghost = el.cloneNode(true);
      ghost.classList.add("ghost");
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      ghost.removeAttribute("aria-live"); // the old text isn't read again on its way out
      Object.assign(ghost.style, { bottom: `${card.clientHeight - el.offsetTop - el.offsetHeight}px`, left: `${el.offsetLeft}px`, width: `${el.offsetWidth}px` });
      return { el, html: el.innerHTML, ghost };
    });
    fn();
    const to = card.offsetHeight;
    if (!from || still.matches || card.classList.contains("min")) return;
    const fade = (el, frames, options) => el.animate(frames, { id: "change", fill: "backwards", ...options });
    for (const { el, html, ghost } of parts) {
      if (el.innerHTML === html && from === to) continue;
      if (ghost) {
        card.append(ghost);
        fade(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE_OUT, fill: "forwards" }).onfinish = () => ghost.remove();
      }
      fade(el, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN, delay: FADE_OUT + 40 });
    }
    // The heading and buttons change in place; Start over, which moves when
    // Next changes width, comes in once the rest has settled
    if (nav.innerHTML !== navHtml) fade(nav.querySelector(".start-over"), [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN, delay: FADE_OUT + RESIZE });
    if (from === to) return;
    const resize = { duration: RESIZE, delay: FADE_OUT - 60, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
    fade(card, [{ height: `${from}px` }, { height: `${to}px` }], resize);
    // The card is laid out from its bottom, so the heading is moved along to stay at its top edge
    fade(head, [{ transform: `translateY(${to - from}px)` }, { transform: "none" }], resize);
  }

  return { change };
}
