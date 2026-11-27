"use client";

import gsap from "gsap";
import { ArrowRight, LocateFixed, MapPin, Mountain } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { assetUrl } from "@/lib/assets";

export function Entry() {
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = intro.current;
    if (!element) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(element, { y: 14, opacity: 0, duration: 0.75, ease: "power2.out" });
    });
    return () => motion.revert();
  }, []);

  return (
    <main className="experience entry">
      <Image
        src={assetUrl("images/alpine-residence.webp")}
        className="entry-image"
        alt=""
        fill
        preload
        unoptimized
        sizes="100vw"
      />
      <div className="entry-shade" aria-hidden="true" />
      <div className="entry-layout">
        <header className="entry-header flex items-center justify-between">
          <div className="brand flex items-center" aria-label="Aura">
            <Mountain aria-hidden="true" size={25} strokeWidth={1.25} />
            <span>AURA</span>
          </div>
          <div className="location flex items-center">
            <MapPin aria-hidden="true" size={14} strokeWidth={1.5} />
            <span>Swiss Alps</span>
          </div>
        </header>

        <div className="entry-content" ref={intro}>
          <p className="eyebrow">An immersive architectural experience</p>
          <h1 className="entry-title">AURA</h1>
          <p className="entry-subtitle">The Alpine Residence</p>
          <p className="entry-description">Step into the double-height living room, where oak and stone frame a panoramic view of the Alps.</p>
          <Link
            href="/living-room/"
            prefetch={false}
            className="enter-button inline-flex items-center justify-between"
          >
            Explore the living room <ArrowRight aria-hidden="true" size={17} strokeWidth={1.6} />
          </Link>
        </div>

        <footer className="entry-footer flex justify-end">
          <p className="image-caption flex items-center">
            <LocateFixed aria-hidden="true" size={15} strokeWidth={1.3} />
            Exterior concept
          </p>
        </footer>
      </div>
    </main>
  );
}
