"use client";

import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { pictures } from "@/lib/photos";

const slides = pictures.map((p) => ({
  src: p.src,
  srcSet: p.srcSet,
  width: p.width,
  height: p.height,
  alt: p.alt,
  description: (
    <span className="label">
      <span className="label-title">{p.title}</span>
      <span>
        {p.rollName}第 {p.frame} 格
        {p.place && `，${p.place}`}
        {p.date && `，${p.date.year} 年 ${p.date.month} 月`}
      </span>
      <span className="label-data">
        {[p.camera, ...p.exposure].filter(Boolean).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </span>
    </span>
  ),
}));

export default function Viewer({ index, onClose }: { index: number; onClose: () => void }) {
  return (
    <Lightbox
      open={index >= 0}
      index={Math.max(index, 0)}
      close={onClose}
      slides={slides}
      plugins={[Captions, Zoom]}
      animation={{ fade: 200, swipe: 320 }}
      controller={{ closeOnPullDown: true, closeOnBackdropClick: true }}
      zoom={{ maxZoomPixelRatio: 2 }}
      labels={{ Previous: "上一张", Next: "下一张", Close: "关闭", "Zoom in": "放大", "Zoom out": "缩小" }}
    />
  );
}
