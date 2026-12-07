// Music lab: one song as four faders. The master section reads the energy of
// the chorus against the verse: the first take sat flat (2.5 LU of loudness
// range), the rewrite holds things back so the chorus has somewhere to go.
import type { IsoFig } from "../types";

const STEMS = ["drums", "bass", "synth", "vocal"];
// fader positions (0..1) for the verse of each take; the chorus is always full
const TAKES = {
  first: { verse: [0.82, 0.8, 0.76, 0.86], range: "2.5 LU" },
  rewrite: { verse: [0.14, 0.3, 0.52, 0.86], range: "5.5 LU" },
};
const CHORUS = [0.92, 0.88, 0.84, 0.94];

export const musiclab: IsoFig = {
  id: "ml",
  name: "Music lab desk",
  hint: "click the meter to change take · space plays verse then chorus · r resets",
  aria: "Isometric mixing desk with four faders for drums, bass, synth and vocal and a loudness meter. Press space to move the song between its verse and its chorus; click the meter to switch between the first take, where the two sound alike, and the rewrite, where the verse holds back. Press r to reset.",
  css: `
    [data-fig="ml"] .ml-ink { fill:var(--ink-hi); font-family:var(--mono); }
    [data-fig="ml"] .ml-mute { fill:var(--ink); font-family:var(--mono); }
    [data-fig="ml"] .ml-knob { transition:transform .45s ease-out; }
    [data-fig="ml"] #ml-meter { cursor:pointer; }
    @media (prefers-reduced-motion: reduce) { [data-fig="ml"] .ml-knob { transition:none; } }
  `,
  mount(stage, api) {
    const K = api.iso.frame([
      [0, 0, 0],
      [300, 0, 0],
      [0, 210, 0],
      [300, 210, 0],
      [40, 20, 130],
      [260, 20, 130],
    ]);
    const { TOP, FRONT, D, box } = K;
    const TRAVEL = 84;

    let svg = box(0, 0, 0, 300, 210, 18, 14);
    svg += `<g transform="${TOP(0, 0, 18)}"><rect class="detail" x="10" y="10" width="280" height="190" rx="8"/>
      ${STEMS.map((name, i) => {
        const x = 52 + i * 65;
        return `<path class="wire-under" d="M${x} 74 V166"/><path class="detail" d="M${x - 9} 82 H${x - 4} M${x - 9} 120 H${x - 4} M${x - 9} 158 H${x - 4}"/>
          <text class="label" x="${x}" y="190" font-size="8" text-anchor="middle">${name}</text>`;
      }).join("")}</g>`;
    // meter bridge
    svg += `<g id="ml-meter" class="press">${box(40, 20, 18, 220, 22, 96, 6)}
      <g transform="${FRONT(40, 42, 114)}"><rect class="glass hot" x="10" y="10" width="200" height="76" rx="4"/>
        <text id="ml-take" class="ml-mute" x="20" y="25" font-size="8"></text>
        <text id="ml-range" class="ml-ink" x="200" y="26" font-size="11" text-anchor="end"></text>
        <g id="ml-bars"></g></g></g>`;
    // the fader caps, back to front
    svg += STEMS.map(
      (_, i) =>
        `<g id="ml-k${i}" class="ml-knob">${box(40 + i * 65, 150, 18, 24, 13, 11, 3)}
        <g transform="${TOP(40 + i * 65, 150, 29)}"><path class="detail" d="M4 6.5 H20"/></g></g>`,
    ).join("");

    stage.setAttribute("viewBox", K.viewBox);
    stage.innerHTML = svg;
    const $ = (id: string) => stage.querySelector<SVGElement>("#ml-" + id)!;

    let take: keyof typeof TAKES = "first";
    let chorus = false;

    function render() {
      const levels = chorus ? CHORUS : TAKES[take].verse;
      levels.forEach((level, i) => {
        const [dx, dy] = D(0, -level * TRAVEL, 0);
        $("k" + i).style.transform = `translate(${dx}px, ${dy}px)`;
      });
      $("bars").innerHTML = levels
        .map((level, i) => {
          const h = 6 + level * 42;
          return `<rect class="scr-accent" x="${28 + i * 44}" y="${80 - h}" width="32" height="${h}" rx="2"/>`;
        })
        .join("");
      $("take").textContent = take === "first" ? "first take" : "rewrite";
      $("range").textContent = `range ${TAKES[take].range}`;
      api.power(chorus);
      api.readout(
        `${take === "first" ? "first take" : "rewrite"} · ${chorus ? "chorus" : "verse"}`,
      );
    }

    const section = () => {
      chorus = !chorus;
      render();
    };
    const swap = () => {
      take = take === "first" ? "rewrite" : "first";
      chorus = false;
      api.flash($("meter"));
      render();
    };
    const reset = () => {
      take = "first";
      chorus = false;
      render();
    };

    $("meter").addEventListener("click", swap);
    render();
    return {
      key: (e) => {
        if (e.key === " " || e.key === "Enter") {
          section();
          return true;
        }
        if (e.key === "r" || e.key === "R") {
          reset();
          return true;
        }
        return false;
      },
      demo: () => {
        api.after(600, swap);
        api.after(1700, section);
      },
    };
  },
};
