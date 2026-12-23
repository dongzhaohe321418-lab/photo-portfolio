"use client";

import { RowsPhotoAlbum } from "react-photo-album";
import SSR from "react-photo-album/ssr";
import "react-photo-album/rows.css";
import type { Roll } from "@/lib/photos";

const BREAKPOINTS = [320, 480, 720, 960, 1200, 1500];

export default function Prints({ roll, onOpen }: { roll: Roll; onOpen: (index: number) => void }) {
  const prints = roll.pictures.filter((p) => p.print);
  if (!prints.length) return null;

  return (
    <section id={roll.id} className="wall">
      <div className="wall-label">
        <h2>{roll.name}</h2>
        <p>{roll.period}</p>
      </div>
      <div className="prints">
        <SSR breakpoints={BREAKPOINTS}>
          <RowsPhotoAlbum
            photos={prints}
            targetRowHeight={(w) => (w < 480 ? 250 : w < 960 ? 320 : 430)}
            rowConstraints={(w) => ({ maxPhotos: w < 720 ? 2 : 3 })}
            spacing={(w) => (w < 720 ? 14 : 28)}
            sizes={{
              size: "calc(100vw - 300px)",
              sizes: [{ viewport: "(max-width: 900px)", size: "calc(100vw - 40px)" }],
            }}
            onClick={({ photo }) => onOpen(photo.index)}
            componentsProps={{
              image: ({ photo }) => ({ style: { backgroundColor: photo.color } }),
            }}
            render={{
              extras: (_, { photo }) => (
                <p className="caption">
                  <span className="no">{photo.frame}</span> <span className="name">{photo.title}</span>{" "}
                  {photo.place && <span className="place">{photo.place}</span>}
                </p>
              ),
            }}
          />
        </SSR>
      </div>
    </section>
  );
}
