"use client";

import { useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";
import ScrollReveal from "@/components/ScrollReveal";
import ScrollProgress from "@/components/ScrollProgress";
import NavBar from "@/components/NavBar";
import BackToTop from "@/components/BackToTop";
import PageTransitionProvider, { usePageTransition } from "@/components/PageTransition";
import { useParallax, useCountUp } from "@/hooks/useScrollAnimation";

function AnimatedStat({ num, suffix, label }: { num: number; suffix: string; label: string }) {
  const { ref, count } = useCountUp(num, 2000);
  return (
    <div className="glass rounded-xl px-5 py-4 text-center">
      <span ref={ref} className="block text-2xl text-accent font-light mb-1">
        {count}{suffix}
      </span>
      {label}
    </div>
  );
}

// span: "wide" = 2 cols, "tall" = 2 rows, "large" = 2x2, undefined = 1x1
type PhotoItem = { src: string; alt: string; span?: "wide" | "tall" | "large" };

const photos: PhotoItem[] = [
  // Row 1: large hero-like landscape + 2 stacked
  { src: "/photos/29d60e2e0b2ba41b280ccddc81d1098b.jpg", alt: "峡谷公路", span: "large" },
  { src: "/photos/DSC_3240.jpg", alt: "河谷与雪山" },
  { src: "/photos/DSC_3165.jpg", alt: "碧蓝湖畔" },
  // Row 2: mixed
  { src: "/photos/DSC_3050.jpg", alt: "冰蓝湖与雪峰", span: "wide" },
  { src: "/photos/DSC_3198.jpg", alt: "湖光山色" },
  { src: "/photos/DSC_2869.jpg", alt: "鲁冰花田", span: "tall" },
  // Row 3
  { src: "/photos/DSC_4078.jpg", alt: "峡湾深谷" },
  { src: "/photos/DSC_3264.jpg", alt: "直升机与雪山" },
  // Astro
  { src: "/photos/DSC_3143.jpg", alt: "银河与天文台", span: "wide" },
  { src: "/photos/DSC_3747.jpg", alt: "星空下的小镇", span: "tall" },
  // Urban block
  { src: "/photos/IMG_4759.jpg", alt: "涩谷十字路口" },
  { src: "/photos/IMG_5551.jpg", alt: "东京夜色" },
  { src: "/photos/IMG_4899.jpg", alt: "飞机与高楼", span: "wide" },
  { src: "/photos/DSC_0216.jpg", alt: "暮色古城" },
  { src: "/photos/DSC_0863.jpg", alt: "摩天轮之夜" },
  { src: "/photos/DSC_2637.jpg", alt: "港湾日落", span: "large" },
  // Architecture + Nature
  { src: "/photos/DSC_4634.jpg", alt: "教堂穹顶", span: "tall" },
  { src: "/photos/DSC_4700.jpg", alt: "大教堂长廊", span: "wide" },
  { src: "/photos/DSC_3891.jpg", alt: "苔藓微光" },
  { src: "/photos/DSC_3176.jpg", alt: "蜿蜒山路" },
  { src: "/photos/IMG_9355.jpg", alt: "码头夕阳" },
  { src: "/photos/IMG_9232.jpg", alt: "湖山远眺", span: "wide" },
  { src: "/photos/IMG_4841.jpg", alt: "神社酒樽" },
  { src: "/photos/DSC_4665.jpg", alt: "英伦古巷" },
];

function QuoteDivider() {
  const { ref, offset } = useParallax(0.3);
  return (
    <div ref={ref} className="absolute inset-0">
      <Image
        src="/photos/DSC_3143.jpg"
        alt=""
        fill
        className="object-cover opacity-15"
        style={{ transform: `translateY(${offset}px) scale(1.15)` }}
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
    </div>
  );
}

function HeroBackground() {
  const { ref, offset } = useParallax(0.4);
  return (
    <div ref={ref} className="absolute inset-0">
      <Image
        src="/photos/hero.jpg"
        alt="Hero background"
        fill
        quality={95}
        className="object-cover opacity-40 transition-transform duration-100 ease-out"
        style={{ transform: `translateY(${offset}px) scale(1.1)` }}
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />
    </div>
  );
}

function HeroCTA() {
  const { navigateTo } = usePageTransition();
  return (
    <a
      href="#gallery"
      onClick={(e) => {
        e.preventDefault();
        navigateTo("#gallery");
      }}
      className="glass-btn inline-block rounded-full px-10 py-3.5 text-sm tracking-[0.3em] uppercase text-white/80 hover:text-white"
    >
      浏览作品
    </a>
  );
}

function PageContent() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <ScrollProgress />
      <NavBar />
      <BackToTop />

      {/* Hero Section — parallax background */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <HeroBackground />
        <div className="relative text-center z-10 animate-fade-up glass-strong rounded-2xl px-12 py-16 md:px-20 md:py-20">
          <h1 className="text-5xl md:text-7xl font-extralight tracking-[0.2em] uppercase mb-6">
            光与影
          </h1>
          <p className="text-muted text-lg md:text-xl font-light tracking-[0.15em] mb-12">
            用镜头捕捉世界的每一个瞬间
          </p>
          <HeroCTA />
        </div>
      </section>

      {/* Gallery Section — staggered reveal */}
      <section id="gallery" className="max-w-[1400px] mx-auto px-8 md:px-12 py-32">
        <ScrollReveal animation="blur">
          <div className="mb-20 text-center">
            <p className="text-muted text-sm tracking-[0.4em] uppercase mb-4">Portfolio</p>
            <h2 className="text-4xl md:text-5xl font-extralight tracking-[0.2em] uppercase mb-6">
              精选作品
            </h2>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto" />
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 auto-rows-[200px] md:auto-rows-[260px] lg:auto-rows-[300px]" style={{ gridAutoFlow: "dense" }}>
          {photos.map((photo, index) => {
            const spanClass =
              photo.span === "large"
                ? "col-span-2 row-span-2"
                : photo.span === "wide"
                ? "col-span-2"
                : photo.span === "tall"
                ? "row-span-2"
                : "";
            // Cycle through different animations for variety
            const animations: Array<"scale" | "fade-up" | "rotate" | "bounce" | "blur"> =
              ["scale", "fade-up", "rotate", "bounce", "blur"];
            const animation = animations[index % animations.length];
            return (
              <ScrollReveal
                key={index}
                animation={animation}
                delay={(index % 4) * 120}
                className={spanClass}
              >
                <div
                  className="gallery-item relative bg-surface cursor-pointer h-full overflow-hidden rounded-md"
                  onClick={() => setLightboxIndex(index)}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    quality={90}
                    className="object-cover"
                    sizes={
                      photo.span === "large"
                        ? "(max-width: 768px) 100vw, 50vw"
                        : photo.span === "wide"
                        ? "(max-width: 768px) 100vw, 50vw"
                        : "(max-width: 768px) 50vw, 25vw"
                    }
                  />
                  <div className="absolute inset-0 flex items-end overflow-hidden">
                    <div className="gallery-caption w-full p-4 md:p-5" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)', }}>
                      <span className="text-sm md:text-base text-white/90 tracking-wider font-light">
                        {photo.alt}
                      </span>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Cinematic Quote Divider */}
      <section className="relative py-32 overflow-hidden">
        <QuoteDivider />
        <div className="relative z-10 max-w-3xl mx-auto px-8 text-center">
          <ScrollReveal animation="blur">
            <blockquote className="text-2xl md:text-3xl font-extralight leading-relaxed text-white/60 italic tracking-wide">
              &ldquo;摄影是时间的切片，让流逝的瞬间成为永恒。&rdquo;
            </blockquote>
          </ScrollReveal>
          <ScrollReveal animation="fade-up" delay={300}>
            <div className="mt-8 w-8 h-px bg-white/20 mx-auto" />
          </ScrollReveal>
        </div>
      </section>

      {/* About Section — split reveal */}
      <section id="about" className="border-t border-border">
        <div className="max-w-5xl mx-auto px-8 md:px-12 py-32">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <ScrollReveal animation="rotate">
              <div className="relative aspect-[3/4] bg-surface rounded-lg overflow-hidden">
                <Image
                  src="/photos/IMG_9355.jpg"
                  alt="码头夕阳"
                  fill
                  quality={90}
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </ScrollReveal>
            <div>
              <ScrollReveal animation="fade-right">
                <p className="text-muted text-sm tracking-[0.4em] uppercase mb-4">About Me</p>
                <h2 className="text-4xl md:text-5xl font-extralight tracking-[0.2em] uppercase mb-6">
                  关于我
                </h2>
                <div className="w-16 h-px bg-gradient-to-r from-white/30 to-transparent mb-10" />
              </ScrollReveal>
              <ScrollReveal animation="fade-right" delay={100}>
                <p className="text-muted leading-loose mb-6 text-base">
                  你好，我是一名独立摄影师。热爱用镜头记录生活中的美好瞬间，
                  专注于风景、人像和街头摄影。
                </p>
              </ScrollReveal>
              <ScrollReveal animation="fade-right" delay={200}>
                <p className="text-muted leading-loose mb-10 text-base">
                  摄影对我来说不仅是一种艺术表达，更是与世界对话的方式。
                  每一张照片背后都有一个值得讲述的故事。
                </p>
              </ScrollReveal>
              <div className="flex gap-5 text-sm text-muted tracking-widest uppercase">
                {[
                  { num: 8, suffix: "+", label: "年经验" },
                  { num: 500, suffix: "+", label: "作品" },
                  { num: 50, suffix: "+", label: "客户" },
                ].map((stat, i) => (
                  <ScrollReveal key={stat.label} animation="bounce" delay={300 + i * 150}>
                    <AnimatedStat num={stat.num} suffix={stat.suffix} label={stat.label} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section — fade up */}
      <section id="contact" className="border-t border-border">
        <div className="max-w-2xl mx-auto px-8 py-32 text-center">
          <ScrollReveal animation="scale">
            <p className="text-muted text-sm tracking-[0.4em] uppercase mb-4">Get In Touch</p>
          </ScrollReveal>
          <ScrollReveal animation="blur" delay={100}>
            <h2 className="text-4xl md:text-5xl font-extralight tracking-[0.2em] uppercase mb-6">
              联系方式
            </h2>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-10" />
          </ScrollReveal>
          <ScrollReveal animation="fade-up" delay={200}>
            <p className="text-muted mb-14 leading-loose text-base">
              如果你对我的作品感兴趣，或有合作意向，欢迎通过以下方式联系我。
            </p>
          </ScrollReveal>
          <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
            <ScrollReveal animation="fade-left" delay={300}>
              <a
                href="mailto:hello@example.com"
                className="glass-btn rounded-full px-10 py-3.5 text-sm tracking-[0.3em] uppercase text-white/80 hover:text-white"
              >
                发送邮件
              </a>
            </ScrollReveal>
            <ScrollReveal animation="fade-right" delay={300}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn rounded-full px-10 py-3.5 text-sm tracking-[0.3em] uppercase text-white/80 hover:text-white"
              >
                Instagram
              </a>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <ScrollReveal animation="fade-up">
          <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted/50 tracking-widest">
            &copy; 2026 摄影集. All rights reserved.
          </div>
        </ScrollReveal>
      </footer>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          images={photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageTransitionProvider>
        <PageContent />
      </PageTransitionProvider>
    </div>
  );
}
