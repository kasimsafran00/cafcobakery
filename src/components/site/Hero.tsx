"use client";

import { StartLink } from "./StartLink";
import { Magnetic, scrollToId } from "./motion";

/** Full-bleed clay video with the static copy on top (Figma: Website • Home B, hero). */
export function Hero() {
  return (
    <section id="home" className="relative isolate flex min-h-[760px] flex-col items-center overflow-hidden bg-[#f7efe2] lg:h-[min(1024px,calc(100svh/var(--site-zoom,1)))] lg:min-h-[680px]">
      <video
        className="fx-hero-video absolute inset-0 -z-10 h-full w-full object-cover object-bottom"
        poster="/hero/cafco-hero-v3-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden
      >
        {/* 16:9 clay video: 2880x1620 for wide screens, 1080p otherwise. */}
        <source src="/hero/cafco-hero-v3-hd.mp4" type="video/mp4" media="(min-width: 1600px)" />
        <source src="/hero/cafco-hero-v3-1080p.mp4" type="video/mp4" />
      </video>
      <div className="flex w-full max-w-[721px] flex-col items-center px-5 pt-[120px] text-center lg:px-0 lg:pt-[clamp(96px,calc(100svh/var(--site-zoom,1)_-_660px),161px)]">
        <span className="fx-intro flex h-[35px] items-center gap-2 rounded-[20px] border border-[#ead9be] bg-white/80 pr-4 pl-3 text-[14px] font-semibold text-[#7a4b1e]" style={{ "--i": 0 } as React.CSSProperties}>
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#f5b829] opacity-70 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-[#f5b829]" />
          </span>
          Wholesale software for bakeries
        </span>
        <h1 className="mt-6 text-[44px] leading-[1.1] font-bold tracking-[-0.034em] text-[#22150e] sm:text-[60px] lg:text-[76px] lg:leading-[92px] lg:tracking-[-2.6px]">
          <span className="fx-line block overflow-hidden pb-1">
            <span className="block" style={{ "--i": 1 } as React.CSSProperties}>Manage Your Bakery</span>
          </span>
          <span className="fx-line block overflow-hidden pb-1">
            <span className="block" style={{ "--i": 2 } as React.CSSProperties}>
              Business <span className="fx-smarter text-[#ffbc20]">Smarter.</span>
            </span>
          </span>
        </h1>
        <p className="fx-intro mt-[18px] max-w-[620px] text-[17px] lg:max-w-none leading-[27px] text-[#6b5545] lg:text-[20px] lg:leading-[30px]" style={{ "--i": 3 } as React.CSSProperties}>
          Inventory, sales, purchases and deliveries for bakery wholesalers,
          <br className="hidden lg:block" /> all in one warm, simple platform.
        </p>
        <div className="fx-intro mt-8 flex flex-wrap justify-center gap-[19px]" style={{ "--i": 4 } as React.CSSProperties}>
          <Magnetic>
            <StartLink
              href="/sign-up"
              className="fx-shine flex h-[54px] w-[186px] items-center justify-center gap-1.5 rounded-[34px] bg-[#fac02e] text-[16px] font-extrabold text-[#11110d] shadow-[0_12px_24px_rgba(227,162,26,0.28)] hover:shadow-[0_16px_32px_rgba(227,162,26,0.42)]"
            >
              Get Started <span className="fx-arrow" aria-hidden>→</span>
            </StartLink>
          </Magnetic>
          <button
            type="button"
            onClick={() => scrollToId("features")}
            className="flex h-[54px] items-center rounded-[28px] border border-[#e6d3b6] bg-white/85 px-6 text-[15px] font-semibold text-[#22150e] backdrop-blur-[20px] hover:border-[#d8bb8c] hover:bg-white"
          >
            Explore Features
          </button>
        </div>
        <p className="fx-intro mt-[18px] text-[14px] text-[#7a6555]" style={{ "--i": 5 } as React.CSSProperties}>
          Free 14-day trial · No card needed · Set up in 10 minutes
        </p>
      </div>
      <button
        type="button"
        onClick={() => scrollToId("features")}
        aria-label="Scroll to features"
        className="fx-intro group absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full bg-white/75 px-3.5 py-2 text-[12px] font-semibold text-[#7a4b1e] backdrop-blur hover:bg-white lg:flex"
        style={{ "--i": 7 } as React.CSSProperties}
      >
        <span className="relative h-[18px] w-3 rounded-full border-2 border-[#7a4b1e]">
          <span className="fx-scroll-dot absolute top-0.5 left-1/2 h-1 w-0.5 -translate-x-1/2 rounded-full bg-[#7a4b1e]" />
        </span>
        Scroll to explore
      </button>
    </section>
  );
}
