// AI films: the real shot list of "Year of More", one block per shot, as tall
// as what it costs in credits. Switch between one model for every shot and a
// model per shot: the singing close-ups go to an avatar model at about a third
// of the price, and the block heights and the bill drop with them.
import type { IsoFig } from "../types";

// seconds, and whether the shot is a singing close-up
const SHOTS: [seconds: number, singing: boolean][] = [
  [8, false],
  [8, true],
  [8, true],
  [6, true],
  [6, false],
  [8, false],
  [8, false],
  [6, true],
  [6, false],
  [6, false],
  [6, false],
];
const FLASH = 1750; // credits per second
const AVATAR = 640;

const k = (n: number) => `${Math.round(n / 1000)}k`;

export const films: IsoFig = {
  id: "fm",
  name: "AI film shot budget",
  hint: "click a shot to switch its model · space compares · r resets",
  aria: "Isometric editing bench: a strip of eleven shots from a music video, each a block as tall as its cost in credits, beside a screen and a play key. Singing close-ups can run on an avatar model that costs about a third as much. Click a shot to switch its model, press space to compare one model for every shot with a model per shot, and r to reset.",
  css: `
    [data-fig="fm"] .fm-ink { fill:var(--ink-hi); font-family:var(--mono); }
    [data-fig="fm"] .fm-mute { fill:var(--ink); font-family:var(--mono); }
    [data-fig="fm"] .fm-shot { cursor:pointer; }
    [data-fig="fm"] .fm-shot.avatar .face.top { fill:var(--accent); }
  `,
  mount(stage, api) {
    const K = api.iso.frame([
      [0, 0, 0],
      [330, 0, 0],
      [0, 180, 0],
      [330, 180, 0],
      [60, 20, 140],
      [270, 20, 140],
    ]);
    const { TOP, FRONT, box } = K;

    let mixed = false;
    const avatar = SHOTS.map(() => false);
    const height = (i: number) => (SHOTS[i][0] * (avatar[i] ? AVATAR : FLASH)) / 280;

    let base = box(0, 0, 0, 330, 180, 8, 14);
    base += `<g transform="${TOP(0, 0, 8)}"><rect class="detail" x="10" y="10" width="310" height="160" rx="8"/>
      <path class="wire-under" d="M24 150 H306"/><path id="fm-wire" class="wire" d="M24 150 H306"/>
      <path id="fm-pulse" class="pulse" pathLength="1000" d="M24 150 H306"/>
      <text class="label" x="306" y="166" font-size="7" text-anchor="end">year of more · 11 shots</text></g>`;
    // the monitor behind the strip
    base += box(70, 18, 8, 190, 16, 6, 4);
    base += box(78, 22, 14, 174, 8, 112, 4);
    base += `<g transform="${FRONT(78, 30, 126)}"><rect class="glass hot" x="8" y="8" width="158" height="96" rx="4"/>
      <text id="fm-mode" class="fm-mute" x="87" y="34" font-size="8" text-anchor="middle"></text>
      <text id="fm-total" class="fm-ink" x="87" y="66" font-size="24" text-anchor="middle"></text>
      <text class="fm-mute" x="87" y="86" font-size="7" text-anchor="middle">credits, estimated</text></g>`;

    stage.setAttribute("viewBox", K.viewBox);
    stage.innerHTML = `${base}<g id="fm-strip"></g>`;
    const $ = (id: string) => stage.querySelector<SVGElement>("#fm-" + id)!;

    function render() {
      $("strip").innerHTML = SHOTS.map(([seconds, singing], i) => {
        const h = height(i);
        const x = 20 + i * 27;
        return `<g class="press fm-shot${avatar[i] ? " avatar" : ""}" data-i="${i}">${box(x, 96, 8, 22, 34, h, 2)}
          <g transform="${FRONT(x, 130, 8 + h)}"><text class="label" x="11" y="10" font-size="6" text-anchor="middle">${seconds}s${singing ? " ♪" : ""}</text></g></g>`;
      }).join("");
      const total = SHOTS.reduce((sum, [s], i) => sum + s * (avatar[i] ? AVATAR : FLASH), 0);
      const count = avatar.filter(Boolean).length;
      $("total").textContent = k(total);
      $("mode").textContent = count ? `avatar model on ${count}` : "one model for all";
      $("wire").classList.toggle("hot", count > 0);
      api.power(count > 0);
      api.readout(count ? `model per shot · ${k(total)}` : `one video model · ${k(total)}`);
    }

    const set = (on: boolean) => {
      mixed = on;
      SHOTS.forEach(([, singing], i) => (avatar[i] = on && singing));
      api.replay($("pulse"), "go");
      render();
    };

    $("strip").addEventListener("click", (event) => {
      const shot = (event.target as Element).closest<SVGElement>(".fm-shot");
      if (!shot) return;
      const i = Number(shot.dataset.i);
      // only a singing close-up can go to the avatar model
      if (!SHOTS[i][1]) return api.readout("a moving shot stays on the video model");
      avatar[i] = !avatar[i];
      render();
    });
    render();
    return {
      key: (e) => {
        if (e.key === " " || e.key === "Enter") {
          set(!mixed);
          return true;
        }
        if (e.key === "r" || e.key === "R") {
          set(false);
          return true;
        }
        return false;
      },
      demo: () => api.after(900, () => set(true)),
    };
  },
};
