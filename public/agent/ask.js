// The question field and the agent's window. The field types example questions
// (prompts) until the reader takes over; the window shows the answers of
// engine.js. Anything typed goes through textContent or esc().
import { executeAgentQuery as query } from "./engine.js";

const TITLE = "AidEM Spatial Intelligence Assistant";
const SEND = `<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15V1M1 5l4-4 4 4"/></svg>`;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstChild;
};

let fields = 0;
// One question field. With typewriter, the examples type themselves until the
// field is focused; hovering the send button holds them and shows the whole
// question, which a click sends.
function createField({ prompts, typewriter, onSubmit, listed = () => false }) {
  const id = `ask-options-${++fields}`;
  const root = el(`<div class="ask">
    <span class="label">Ask a question about this event</span>
    <ul class="options" id="${id}" role="listbox" aria-label="Example questions" hidden></ul>
    <div class="field">
      <div class="input">
        <p aria-hidden="true"><span class="typed"></span><span class="rest"></span></p>
        <textarea rows="1" aria-label="Ask a question about this event" role="combobox" aria-expanded="false" aria-controls="${id}" aria-autocomplete="list"></textarea>
      </div>
      <button type="button" class="btn send" data-variant="secondary" data-size="icon" aria-label="Send question">${SEND}</button>
    </div>
  </div>`);
  const input = root.querySelector("textarea"), send = root.querySelector(".send"), list = root.querySelector(".options");
  const typed = root.querySelector(".typed"), rest = root.querySelector(".rest"), ghost = root.querySelector("p");
  prompts.forEach((p, i) => {
    const li = el(`<li role="option" id="${id}-${i}" aria-selected="false"></li>`);
    li.textContent = p;
    list.append(li);
  });

  let current = 0, count = 0; // the example on screen and how much of it is typed
  let hovered = false, focused = false, active = -1;
  const idle = () => typewriter && !focused && !input.value;

  // The untyped rest keeps its space, so the field doesn't change height (and
  // move the button from under the pointer) as the question types or shows whole
  function draw(typing = false) {
    const on = idle();
    ghost.hidden = !on;
    root.classList.toggle("typewriting", on);
    if (!on) return;
    const text = prompts[current], n = hovered || still.matches ? text.length : count;
    typed.textContent = text.slice(0, n);
    rest.textContent = text.slice(n);
    ghost.classList.toggle("typing", typing && !hovered);
  }
  function grow() {
    input.style.height = "";
    if (input.value) input.style.height = `${input.scrollHeight}px`;
  }
  function highlight(i) {
    active = i;
    [...list.children].forEach((li, j) => li.setAttribute("aria-selected", j === i));
    if (i >= 0) input.setAttribute("aria-activedescendant", `${id}-${i}`);
    else input.removeAttribute("aria-activedescendant");
  }
  // The examples, above the field, while it is focused and empty
  function options(open) {
    open = open && !listed(); // not while the window itself lists them
    list.hidden = !open;
    input.setAttribute("aria-expanded", open);
    highlight(-1);
  }
  function submit(text) {
    if (!text.trim()) return;
    input.value = "";
    grow();
    options(false);
    input.blur();
    draw();
    onSubmit(text.trim());
  }
  const pick = (text) => {
    input.value = text;
    submit(text);
  };

  input.addEventListener("focus", () => {
    focused = true;
    options(!input.value);
    draw();
  });
  input.addEventListener("blur", () => {
    focused = false;
    options(false);
    draw();
  });
  input.addEventListener("click", () => options(!input.value));
  input.addEventListener("input", () => {
    grow();
    options(!input.value);
  });
  input.addEventListener("keydown", (e) => {
    const open = !list.hidden;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (open && active >= 0) pick(prompts[active]);
      else submit(input.value);
    } else if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const n = prompts.length, d = e.key === "ArrowDown" ? 1 : -1;
      highlight(active < 0 ? (d > 0 ? 0 : n - 1) : (active + d + n) % n);
    } else if (open && e.key === "Escape") {
      e.stopPropagation();
      options(false);
    }
  });
  list.addEventListener("mousedown", (e) => e.preventDefault()); // the field keeps focus
  list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (li) pick(li.textContent);
  });
  send.addEventListener("mouseenter", () => {
    hovered = true;
    draw();
  });
  send.addEventListener("mouseleave", () => {
    hovered = false;
    draw();
  });
  send.addEventListener("mousedown", (e) => e.preventDefault()); // so a focused field stays focused
  send.addEventListener("click", () => submit(idle() ? prompts[current] : input.value));

  // Type an example, hold it 5 s, backspace it, type the next
  async function type() {
    const step = async (ms) => {
      await wait(ms);
      while (!idle() || hovered) await wait(100);
    };
    for (;;) {
      while (count < prompts[current].length) {
        count = still.matches ? prompts[current].length : count + 1;
        draw(true);
        await step(35 + Math.random() * 50);
      }
      draw();
      await step(5000);
      while (count > 0) {
        count = still.matches ? 0 : count - 1;
        draw(true);
        await step(25);
      }
      current = (current + 1) % prompts.length;
      await step(400);
    }
  }
  draw();
  if (typewriter && prompts.length) type();
  return { root, input, options };
}

// --- Answers: the engine's Markdown, escaped, in the few forms it uses
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const EMOJI = /(?:\p{Extended_Pictographic}|\u{FE0F})+ ?/gu;
const FOLLOW_UP = /<button class="agent-chip"[^>]*sendAgentQuery\('([^']*)'\)">(.*?)<\/button>/;

const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

function toHtml(md) {
  const out = [], lists = []; // open lists: [indent, tag]
  const close = (indent = -1) => {
    while (lists.length && lists.at(-1)[0] > indent) out.push(`</li></${lists.pop()[1]}>`);
  };
  const lines = md.replace(EMOJI, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], text = line.trim();
    const item = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (item) {
      const indent = item[1].length, tag = /\d/.test(item[2]) ? "ol" : "ul";
      close(indent);
      if (lists.at(-1)?.[0] === indent) out.push("</li><li>");
      else {
        lists.push([indent, tag]);
        out.push(`<${tag}${tag === "ol" ? ` start="${parseInt(item[2], 10)}"` : ""}><li>`);
      }
      const chip = item[3].match(FOLLOW_UP);
      out.push(chip ? `<button type="button" class="btn follow-up" data-variant="outline" data-size="sm" data-ask="${esc(chip[1])}">${esc(chip[2])}</button>` : inline(item[3]));
      continue;
    }
    close();
    if (!text) continue;
    const heading = text.match(/^(#{3,4}) (.*)$/);
    if (heading) out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`);
    else if (/^-{3,}$/.test(text)) out.push("<hr>");
    else if (text.startsWith(">")) out.push(`<blockquote>${inline(text.slice(1).trim())}</blockquote>`);
    else if (text.startsWith("|")) {
      const rows = [];
      for (; lines[i]?.trim().startsWith("|"); i++) rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|"));
      i--;
      const tr = (cells, td) => `<tr>${cells.map((c) => `<${td}>${inline(c.trim())}</${td}>`).join("")}</tr>`;
      out.push(`<div class="table"><table>${tr(rows[0], "th")}${rows.slice(2).map((r) => tr(r, "td")).join("")}</table></div>`);
    } else if (/^\*\*[^*]+:\*\*$/.test(text)) out.push(`<p class="subhead">${inline(text)}</p>`);
    else out.push(`<p>${inline(text)}</p>`);
  }
  close();
  return out.join("");
}

/**
 * The ask box and its window. container: what the window covers.
 * onAnswer(result): the engine's result ({ facility, view, … }), for the page's
 * map. onClose: the window closed. Returns { element (the ask box), open,
 * close }; a page that only opens the window leaves element out.
 */
export function createAgent({ prompts, container, onAnswer, onClose }) {
  const box = createField({ prompts, typewriter: true, onSubmit: ask });
  const follow = createField({ prompts, typewriter: false, onSubmit: ask, listed: () => suggestions.isConnected });
  // What the empty window offers, as the agent's first message
  const suggestions = el(`<div class="suggestions"><p>Try these example prompts</p><ul aria-label="Example questions"></ul></div>`);
  for (const p of prompts) {
    const li = el(`<li><button type="button" class="btn" data-variant="secondary"></button></li>`);
    li.firstChild.textContent = li.firstChild.dataset.ask = p;
    suggestions.lastChild.append(li);
  }
  follow.root.querySelector(".label").hidden = true;
  follow.input.placeholder = "Ask a question about this event";

  const panel = el(`<section class="agent" aria-label="${TITLE}" tabindex="-1" hidden>
    <header><h2>${TITLE}</h2><button type="button" class="btn close" data-variant="ghost" data-size="icon" aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button></header>
    <div class="messages" aria-live="polite"></div>
  </section>`);
  panel.append(follow.root);
  container.append(panel);
  const messages = panel.querySelector(".messages");
  let leaving = null; // the slide out, while it runs
  let answering = 0; // the timer for onAnswer
  let opener = null; // where the focus goes back to
  // What the window covers can't be reached while it is open, also what the
  // page adds meanwhile
  const cover = (on) => {
    for (const c of container.children) if (c !== panel) c.inert = on;
  };
  new MutationObserver(() => {
    if (!panel.hidden && !leaving) cover(true);
  }).observe(container, { childList: true });
  const SLIDE = 300;

  function hide() {
    leaving = null;
    panel.hidden = true;
  }
  function open() {
    if (leaving) { // reopened mid-way: start afresh
      leaving.cancel();
      hide();
    }
    if (!panel.hidden) return;
    const from = document.activeElement;
    opener = from && from !== document.body && !panel.contains(from) ? from : null;
    // The conversation stays until the page is left
    if (!messages.children.length) messages.append(suggestions);
    follow.options(false); // in case it was left open
    panel.hidden = false;
    cover(true);
    if (!still.matches) panel.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: SLIDE, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  }
  const enter = (node, delay) =>
    node.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 280, delay, easing: "ease-out", fill: "backwards" });
  // The question comes in, and after a pause the answer, block by block.
  // Returns when the answer starts.
  function reveal(question, answer, wait) {
    if (still.matches) return 0;
    const start = wait + 600;
    enter(question, wait);
    answer.querySelectorAll(":scope > :not(ul, ol), li").forEach((node, i) => enter(node, start + i * 80));
    return start;
  }
  async function ask(text) {
    const question = el(`<p class="question"></p>`);
    question.textContent = text;
    const answer = el(`<div class="answer"><em>Analyzing spatial data and querying AidEM spatial engine...</em></div>`);
    const wait = panel.hidden || leaving ? SLIDE : 0;
    open();
    suggestions.remove();
    messages.append(question, answer);
    messages.scrollTop = question.offsetTop - messages.offsetTop - 16;
    panel.focus({ preventScroll: true });

    let result = null;
    try {
      result = await query(text);
      answer.innerHTML = toHtml(result.answer_markdown);
    } catch (err) {
      console.error(err);
      answer.textContent = "The question couldn’t be answered. Try another one.";
    }

    const start = reveal(question, answer, wait);
    clearTimeout(answering);
    if (result) answering = setTimeout(() => onAnswer?.(result), start);
  }
  function close() {
    if (panel.hidden || leaving) return;
    clearTimeout(answering);
    const held = panel.contains(document.activeElement);
    cover(false);
    if (held) (opener?.isConnected ? opener : container.querySelector(".ask-agent"))?.focus({ preventScroll: true });
    if (still.matches) hide();
    else {
      leaving = panel.animate([{ transform: "none" }, { transform: "translateX(100%)" }], { duration: SLIDE, easing: "cubic-bezier(0.4, 0, 0.8, 0.4)", fill: "forwards" });
      leaving.onfinish = () => {
        leaving.cancel();
        hide();
      };
    }
    onClose?.();
  }
  panel.querySelector(".close").addEventListener("click", close);
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  messages.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ask]");
    if (b) ask(b.dataset.ask);
  });
  return {
    element: box.root,
    open: () => {
      open();
      follow.input.focus({ preventScroll: true }); // the example questions show
    },
    close,
  };
}
