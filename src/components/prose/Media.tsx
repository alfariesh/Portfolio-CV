import type { ReactNode } from "react";

// Excerpts the case studies play from public/media/. Nothing is fetched until
// someone presses play: the poster is all a visitor downloads.
export function Film({
  name,
  label,
  children,
}: {
  name: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <figure className="media">
      <video
        className="media__video"
        src={`/media/${name}.mp4`}
        poster={`/media/${name}.jpg`}
        aria-label={label}
        controls
        playsInline
        preload="none"
        width={960}
        height={540}
      />
      <figcaption className="media__caption">{children}</figcaption>
    </figure>
  );
}

type Take = {
  name: string;
  label: string;
  /** Short-term loudness in LUFS, one value per four seconds of the whole song. */
  loudness: number[];
};

const FLOOR = -21;
const CEILING = -8;

/** Two takes of one song: how loud each is over time, and a stretch of each to play. */
export function SongCompare({ takes, children }: { takes: Take[]; children: ReactNode }) {
  return (
    <figure className="media">
      {takes.map((take) => (
        <div key={take.name} className="take">
          <p className="caps take__label">{take.label}</p>
          <div className="take__bars" role="img" aria-label={`loudness over time, ${take.label}`}>
            {take.loudness.map((value, i) => (
              <span key={i} style={{ height: `${((value - FLOOR) / (CEILING - FLOOR)) * 100}%` }} />
            ))}
          </div>
          <audio
            className="take__audio"
            src={`/media/${take.name}.m4a`}
            aria-label={`excerpt, ${take.label}`}
            controls
            preload="none"
          />
        </div>
      ))}
      <figcaption className="media__caption">{children}</figcaption>
    </figure>
  );
}
