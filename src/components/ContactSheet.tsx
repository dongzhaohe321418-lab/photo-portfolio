import { pictures, rolls, type Picture } from "@/lib/photos";

// Three hand-drawn loops, so neighbouring marks do not look stamped.
const MARKS = [
  "M8 5C32 1 68 5 97 2C101 28 96 66 98 97C66 101 34 96 3 98C0 68 5 32 2 -2",
  "M94 0C62 5 32 1 3 4C-1 34 4 68 1 98C34 102 68 95 99 98C96 64 101 32 96 -4",
  "M-2 4C34 0 66 4 98 1C102 36 97 64 100 96C70 100 30 97 1 100C-1 62 3 36 1 1",
];

function Frame({ picture: p, onOpen }: { picture: Picture; onOpen: (index: number) => void }) {
  const picked = p.print || p.cover;
  return (
    <li>
      <button
        type="button"
        className="frame"
        data-picked={picked || undefined}
        onClick={() => onOpen(p.index)}
        aria-label={`${p.rollName}第 ${p.frame} 格，${p.title}`}
      >
        {/* Upright frames are too narrow for the camera name */}
        <span className="edge" aria-hidden="true">{p.width > p.height && p.camera}</span>
        <span className="picture" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.srcSet[0].src} alt="" loading="lazy" decoding="async" width={p.srcSet[0].width} height={p.srcSet[0].height} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={MARKS[p.index % MARKS.length]} vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
        <span className="edge" aria-hidden="true">{p.frame}</span>
      </button>
    </li>
  );
}

export default function ContactSheet({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <section id="film" className="light-table" aria-labelledby="film-title">
      <div className="table-note">
        <h2 id="film-title">底片</h2>
        <p>共 {pictures.length} 格，点开任意一格看大图。红笔圈出的，放大在下面。</p>
      </div>
      {rolls.map((roll) => (
        <div className="roll" key={roll.id}>
          <a className="roll-name" href={`#${roll.id}`}>{roll.name}</a>
          <ol className="film">
            {roll.pictures.map((p) => (
              <Frame key={p.key} picture={p} onOpen={onOpen} />
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
