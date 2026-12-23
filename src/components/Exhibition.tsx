"use client";

import { useState } from "react";
import ContactSheet from "./ContactSheet";
import Prints from "./Prints";
import Viewer from "./Viewer";
import { cameras, cover, period, pictures, rolls, srcSetOf } from "@/lib/photos";
import site from "../../content/site.json";

export default function Exhibition() {
  const [index, setIndex] = useState(-1);

  return (
    <>
      <header className="hero">
        {/* Static export: the sized files are made by scripts/photos.mjs */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.src} srcSet={srcSetOf(cover)} sizes="(max-width: 760px) 300vw, 100vw" alt={cover.alt} fetchPriority="high" />
        <nav aria-label="页面导航">
          <a href="#film">底片</a>
          <a href={`#${rolls[0].id}`}>作品</a>
          <a href="#about">关于</a>
        </nav>
        <div className="hero-text">
          <div>
            <h1>{site.title}</h1>
            <p>{pictures.length} 张照片，{period(pictures)}</p>
          </div>
          <button type="button" onClick={() => setIndex(cover.index)}>
            {cover.title}，{cover.place ?? cover.rollName}
          </button>
        </div>
      </header>

      <main>
        <ContactSheet onOpen={setIndex} />
        {rolls.map((roll) => (
          <Prints key={roll.id} roll={roll} onOpen={setIndex} />
        ))}

        <section id="about" className="wall about">
          <h2>关于</h2>
          <div className="about-body">
            <p>
              这些照片拍于 {period(pictures)}，一路经过新西兰南岛、悉尼、东京、北海道、剑桥和伊利。底片按拍摄的地方分卷，每一格都保留原来的画幅，没有为排版裁切。
            </p>
            <table>
              <caption>用过的相机</caption>
              <tbody>
                {cameras.map(([name, count]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{count} 张</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(site.email || site.instagram) && (
              <p className="contact">
                {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
                {site.instagram && <a href={`https://www.instagram.com/${site.instagram}/`}>Instagram @{site.instagram}</a>}
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="wall-footer">
        <p>© 2026 {site.title}</p>
        <a href="#film">回到底片</a>
      </footer>

      <Viewer index={index} onClose={() => setIndex(-1)} />
    </>
  );
}
