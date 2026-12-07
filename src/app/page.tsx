"use client";

import { useRef } from "react";
import { Contact } from "@/components/site/Contact";
import { Faq } from "@/components/site/Faq";
import { Features } from "@/components/site/Features";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { ScaleToWidth, useReveal } from "@/components/site/motion";
import { Nav, ScrollProgress } from "@/components/site/Nav";
import { Pricing } from "@/components/site/Pricing";
import { Steps } from "@/components/site/Steps";

/** Marketing homepage, built from Figma "Website • Home B (bento, scrolling)". */
export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root} className="fx-scope overflow-x-clip bg-[#f7efe2] text-[#22150e]">
      <ScrollProgress />
      <ScaleToWidth>
        <Nav />
        <main>
          <Hero />
          <Features />
          <Steps />
          <Pricing />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </ScaleToWidth>
    </div>
  );
}
