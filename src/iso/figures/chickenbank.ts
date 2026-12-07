// Chicken Bank: a money book that reads on the device and saves nothing by
// itself. A typed note, a voice note or a receipt is read into drafts on the
// phone; only saving sends them along the wire into the wallet pocket. The egg
// is the way into capture, and no wire leaves the plate.
import type { IsoFig } from "../types";

type Draft = [name: string, amount: number];
type Source = { id: string; name: string; drafts: Draft[] };

const SOURCES: Source[] = [
  {
    id: "text",
    name: "typed note",
    drafts: [
      ["lunch", 84_000],
      ["taxi home", 32_500],
    ],
  },
  { id: "voice", name: "voice note", drafts: [["coffee", 35_000]] },
  { id: "receipt", name: "receipt", drafts: [["groceries", 128_000]] },
];
const START = 1_000_000;

// floor wires: each source to the phone's dock, then the dock to the pocket
const IN: Record<string, string> = {
  text: "M90 190 V170 Q90 150 110 150 H150 Q160 150 160 140 V66",
  voice: "M66 138 H150 Q160 138 160 128 V66",
  receipt: "M50 84 V100 Q50 112 62 112 H148 Q160 112 160 100 V66",
};
const OUT = "M196 66 V104 Q196 114 206 114 H236 Q246 114 246 124 V142";

const money = (n: number) => n.toLocaleString("en-US");

export const chickenbank: IsoFig = {
  id: "cb",
  name: "Chicken Bank capture",
  hint: "click a source or the egg · space reads, then saves · r resets",
  aria: "Isometric money desk: a receipt, a microphone and a keyboard wired into a standing phone, an egg, and a leather wallet pocket holding cards. Click a source or press space to read it on the device into drafts on the phone; press space again or click the phone to save them, and the pocket's total changes. Nothing reaches the pocket until it is saved, and no wire leaves the desk. Press r to reset.",
  css: `
    [data-fig="cb"] .glass { vector-effect:non-scaling-stroke; }
    [data-fig="cb"] .cb-ink { fill:var(--ink-hi); font-family:var(--mono); }
    [data-fig="cb"] .cb-mute { fill:var(--ink); font-family:var(--mono); }
    [data-fig="cb"] .cb-draft { fill:var(--deck); stroke:var(--accent); stroke-width:1; stroke-dasharray:3 2; vector-effect:non-scaling-stroke; }
    [data-fig="cb"] .cb-on { fill:var(--panel); font-family:var(--mono); }
    [data-fig="cb"] .cb-stitch { fill:none; stroke:var(--line); stroke-width:1; stroke-dasharray:3 3; vector-effect:non-scaling-stroke; }
    [data-fig="cb"] .cb-card { transition:transform .35s ease-out; }
    [data-fig="cb"] .cb-card.up { transform:translateY(-14px); }
    [data-fig="cb"] .cb-egg { transition:transform .18s ease-out; cursor:pointer; }
    [data-fig="cb"] .cb-egg.hop { transform:translateY(-12px); }
    [data-fig="cb"] .press.latched .label { fill:var(--panel); }
    [data-fig="cb"] .press.latched .detail { stroke:var(--panel); }
    @media (prefers-reduced-motion: reduce) {
      [data-fig="cb"] .cb-card, [data-fig="cb"] .cb-egg { transition:none; }
    }
  `,
  mount(stage, api) {
    const K = api.iso.frame([
      [0, 0, 0],
      [310, 0, 0],
      [0, 236, 0],
      [310, 236, 0],
      [124, 40, 162],
      [212, 40, 162],
      [30, 76, 90],
    ]);
    const { P, TOP, FRONT, SIDE, box } = K;
    const { slits, esc } = api.iso;

    let svg = box(0, 0, 0, 310, 236, 8, 14);
    svg += `<g transform="${TOP(0, 0, 8)}"><rect class="detail" x="10" y="10" width="290" height="216" rx="8"/>
      ${[
        [18, 18],
        [292, 18],
        [18, 218],
        [292, 218],
      ]
        .map(([x, y]) => `<circle class="detail" cx="${x}" cy="${y}" r="3"/>`)
        .join("")}
      <text class="label" x="204" y="218" font-size="7" opacity=".7">stays on this device</text>
      ${[...Object.values(IN), OUT].map((d) => `<path class="wire-under" d="${d}"/>`).join("")}
      ${SOURCES.map((s) => `<path id="cb-w-${s.id}" class="wire" d="${IN[s.id]}"/>`).join("")}
      <path id="cb-w-out" class="wire" d="${OUT}"/>
      ${SOURCES.map((s) => `<path id="cb-p-${s.id}" class="pulse" pathLength="1000" d="${IN[s.id]}"/>`).join("")}
      <path id="cb-p-out" class="pulse" pathLength="1000" d="${OUT}"/></g>`;

    // receipt in its clip
    svg += box(28, 70, 8, 44, 14, 8, 3);
    svg += `<g class="press" id="cb-s-receipt">${box(32, 75, 16, 36, 4, 70)}
      <g transform="${FRONT(32, 79, 86)}">
        <text class="label" x="18" y="11" font-size="6" text-anchor="middle">receipt</text>
        ${[18, 25, 32, 39]
          .map((y) => `<path class="detail" d="M5 ${y} H21 M26 ${y} H31"/>`)
          .join("")}
        <path class="detail" d="M5 47 H31"/>
        <text class="label" x="31" y="56" font-size="6" text-anchor="end">128,000</text>
        <path class="detail" d="M5 63 l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 2 2"/></g></g>`;

    // the phone in its dock
    svg += box(122, 36, 8, 92, 30, 6, 6);
    svg += `<g class="press" id="cb-phone">${box(130, 44, 14, 76, 10, 146, 6)}
      <g transform="${FRONT(130, 54, 160)}">
        <clipPath id="cb-clip"><rect x="6" y="12" width="64" height="122" rx="4"/></clipPath>
        <rect class="detail" x="31" y="5" width="14" height="2" rx="1"/>
        <rect id="cb-glass" class="glass" x="6" y="12" width="64" height="122" rx="4"/>
        <g id="cb-scr" clip-path="url(#cb-clip)"></g>
        <rect class="detail" x="29" y="139" width="18" height="2" rx="1"/></g></g>`;

    // microphone: base, stalk, capsule
    svg += `<g class="press" id="cb-s-voice">${box(40, 126, 8, 26, 26, 5, 13)}
      ${box(50, 136, 13, 6, 6, 22, 3)}
      ${box(42, 128, 35, 22, 22, 38, 11)}
      <g transform="${FRONT(42, 150, 73)}">${[10, 15, 20, 25]
        .map((y) => `<line class="detail" x1="6" y1="${y}" x2="16" y2="${y}"/>`)
        .join("")}</g></g>`;

    // keyboard slab, three rows of keys
    let keys = box(22, 182, 8, 98, 40, 8, 5);
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 6 - (row === 2 ? 3 : 0); i++) {
        const w = row === 2 && i === 1 ? 40 : 12;
        const x = row === 2 ? [27, 43, 87][i] : 27 + i * 15;
        keys += box(x, 187 + row * 11, 16, w + (row === 2 && i !== 1 ? 6 : 0), 8, 3);
      }
    svg += `<g class="press" id="cb-s-text">${keys}</g>`;

    // the egg: the way into capture
    const [ex, ey] = P(158, 184, 8);
    svg += `<g transform="${TOP(0, 0, 8)}"><ellipse class="detail" cx="158" cy="184" rx="17" ry="17"/></g>`;
    svg += `<g id="cb-egg" class="cb-egg"><path class="face top" d="M${ex} ${ey - 36}
      C${ex + 9} ${ey - 36} ${ex + 15} ${ey - 21} ${ex + 15} ${ey - 12}
      C${ex + 15} ${ey - 3} ${ex + 8} ${ey + 3} ${ex} ${ey + 3}
      C${ex - 8} ${ey + 3} ${ex - 15} ${ey - 3} ${ex - 15} ${ey - 12}
      C${ex - 15} ${ey - 21} ${ex - 9} ${ey - 36} ${ex} ${ey - 36}Z"/>
      <path class="detail" d="M${ex - 8} ${ey - 24} Q${ex - 5} ${ey - 30} ${ex} ${ey - 31}"/></g>`;

    // the wallet pocket: back and left walls, cards, right and front walls
    svg += box(200, 142, 8, 92, 7, 54, 3);
    svg += box(200, 149, 8, 7, 28, 44, 3);
    const card = (id: string, y: number, h: number, label: string) =>
      `<g id="cb-card-${id}" class="cb-card">${box(212, y, 10, 68, 5, h, 2)}
        <g transform="${FRONT(212, y + 5, 10 + h)}"><rect class="detail" x="6" y="6" width="10" height="7" rx="1.5"/>
          <text class="label" x="62" y="12" font-size="6" text-anchor="end">${label}</text></g></g>`;
    svg += card("back", 154, 66, "bank");
    svg += card("front", 165, 54, "cash");
    svg += box(285, 149, 8, 7, 28, 44, 3);
    svg += box(200, 177, 8, 92, 9, 40, 3);
    svg += `<g transform="${FRONT(200, 186, 48)}">
      <rect class="cb-stitch" x="5" y="5" width="82" height="30" rx="3"/>
      <text class="label" x="46" y="15" font-size="6" text-anchor="middle">total cash</text>
      <text id="cb-total" class="cb-ink" x="46" y="28" font-size="11" text-anchor="middle"></text></g>`;
    svg += `<g transform="${SIDE(292, 186, 48)}">${slits(5, 31, 26, 5, 35)}</g>`;

    stage.setAttribute("viewBox", K.viewBox);
    stage.innerHTML = svg;
    const $ = (id: string) => stage.querySelector<SVGElement>("#cb-" + id)!;

    const st = {
      next: 0,
      source: -1,
      drafts: [] as Draft[],
      total: START,
      saved: 0,
      phase: "idle" as "idle" | "reading" | "draft" | "saving" | "saved",
    };
    let gen = 0;
    const later = (ms: number, fn: () => void) => {
      const g = gen;
      api.after(ms, () => {
        if (g === gen) fn();
      });
    };

    const t = (x: number, y: number, size: number, s: string, cls = "cb-ink", anchor = "start") =>
      `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;

    function screen() {
      if (st.phase === "idle")
        return (
          t(38, 66, 7, "new entry", "cb-ink", "middle") +
          t(38, 77, 6, "say it, snap it", "cb-mute", "middle") +
          t(38, 86, 6, "or type it", "cb-mute", "middle")
        );
      if (st.phase === "reading")
        return (
          t(38, 68, 6.5, "reading", "cb-ink", "middle") +
          t(38, 79, 6, "on device…", "cb-mute", "middle") +
          `<rect class="scr-accent blink" x="35" y="86" width="6" height="2"/>`
        );
      if (st.phase === "saved")
        return (
          `<circle class="scr-accent" cx="38" cy="58" r="11"/>` +
          t(38, 61.5, 10, "✓", "cb-on", "middle") +
          t(38, 82, 7, "saved", "cb-ink", "middle") +
          t(38, 93, 6, `${st.saved} in the book`, "cb-mute", "middle")
        );
      let s = t(11, 24, 7, "drafts") + t(65, 24, 6, SOURCES[st.source].id, "cb-mute", "end");
      st.drafts.forEach(([name, amount], i) => {
        const y = 31 + i * 25;
        s += `<rect class="cb-draft" x="10" y="${y}" width="56" height="21" rx="2.5"/>
          ${t(14, y + 9, 6, name, "cb-mute")}${t(62, y + 17.5, 7.5, money(amount), "cb-ink", "end")}`;
      });
      s += t(38, 106, 5.5, "check before saving", "cb-mute", "middle");
      s += `<rect class="scr-accent" x="11" y="113" width="54" height="13" rx="3" opacity="${st.phase === "saving" ? 0.45 : 1}"/>
        ${t(38, 122, 6.5, st.phase === "saving" ? "saving…" : "save", "cb-on", "middle")}`;
      return s;
    }

    function render() {
      const reading = st.phase === "reading";
      SOURCES.forEach((s, i) => {
        const on = st.source === i && (reading || st.phase === "draft");
        $("s-" + s.id).classList.toggle("latched", on);
        $("w-" + s.id).classList.toggle("hot", on);
      });
      $("w-out").classList.toggle("hot", st.phase === "saving" || st.phase === "saved");
      $("card-front").classList.toggle("up", st.phase === "saved");
      $("glass").classList.toggle("hot", st.phase !== "idle");
      $("total").textContent = money(st.total);
      $("scr").innerHTML = screen();
      api.power(st.phase !== "idle");
      api.readout(
        st.phase === "idle"
          ? "nothing saved yet"
          : reading
            ? `reading the ${SOURCES[st.source].name} on device…`
            : st.phase === "draft"
              ? `${st.drafts.length} draft${st.drafts.length > 1 ? "s" : ""} · not in the book yet`
              : st.phase === "saving"
                ? "saving…"
                : `saved · total cash ${money(st.total)}`,
      );
    }

    function read(i: number) {
      if (st.phase === "reading" || st.phase === "saving") return;
      st.source = i;
      st.next = (i + 1) % SOURCES.length;
      st.phase = "reading";
      const source = SOURCES[i];
      const egg = $("egg");
      egg.classList.add("hop");
      later(180, () => egg.classList.remove("hop"));
      api.replay($("p-" + source.id), "go");
      render();
      later(620, () => {
        st.drafts = source.drafts;
        st.phase = "draft";
        render();
      });
    }

    function save() {
      if (st.phase !== "draft") return;
      st.phase = "saving";
      api.flash($("phone"));
      api.replay($("p-out"), "go");
      render();
      later(560, () => {
        const spent = st.drafts.reduce((sum, [, amount]) => sum + amount, 0);
        // a fresh pocket once this one has run low
        st.total = st.total < spent ? START - spent : st.total - spent;
        st.saved += st.drafts.length;
        st.phase = "saved";
        render();
      });
    }

    const advance = () => (st.phase === "draft" ? save() : read(st.next));

    function reset() {
      gen++;
      Object.assign(st, { next: 0, source: -1, drafts: [], total: START, saved: 0, phase: "idle" });
      $("egg").classList.remove("hop");
      render();
    }

    SOURCES.forEach((s, i) =>
      $("s-" + s.id).addEventListener("click", () => {
        api.flash($("s-" + s.id), 200);
        read(i);
      }),
    );
    $("egg").addEventListener("click", advance);
    $("phone").addEventListener("click", advance);
    render();
    return {
      key: (e) => {
        if (e.key === " " || e.key === "Enter") {
          advance();
          return true;
        }
        if (e.key === "r" || e.key === "R") {
          reset();
          return true;
        }
        return false;
      },
      demo: () => [200, 1300, 2600].forEach((ms) => api.after(ms, advance)),
    };
  },
};
