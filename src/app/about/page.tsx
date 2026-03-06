"use client";

import { useState } from "react";
import { Award, Palette, Users, Globe, ArrowUpRight, Eye, PenTool, Sparkles, Compass, Heart } from "lucide-react";

export default function AboutSection() {
  const [hoveredStat, setHoveredStat] = useState<string | null>(null);

  const stats = [
    { id: "exhibitions", icon: Globe, number: "150+", label: "Exhibitions" },
    {
      id: "artworks",
      icon: Palette,
      number: "500+",
      label: "Artworks Created",
    },
    { id: "awards", icon: Award, number: "25+", label: "Awards Won" },
    {
      id: "collectors",
      icon: Users,
      number: "1000+",
      label: "Happy Collectors",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-900 dark:text-gray-100 relative overflow-hidden transition-colors duration-300">
      {/* Decorative elements */}

      {/* Grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      ></div>
      <div className="absolute inset-0 dark:opacity-5 pointer-events-none opacity-0"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "80px 80px"
        }}
      />

      {/* MODIFIED: Added responsiveness to padding for better mobile consumption */}
      <div className="container mx-auto px-4 sm:px-6 py-12 md:py-24 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          {/* MODIFIED: Reduced margins and text sizes for mobile */}
          <div className="mb-16 md:mb-24">
            <div className="flex items-center gap-4 mb-4 md:mb-8">
              <div className="w-10 md:w-16 h-px bg-neutral-900 dark:bg-white"></div>
              <span className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500">
                Captain Hans Yaeggy
              </span>
            </div>
            <h1 className="md:text-5xl text-3xl font-extralight tracking-tight leading-none italic">
              Watercolor Artist & Airline Captain
            </h1>
          </div>

          {/* Main Content Grid */}
          {/* MODIFIED: Reduced gap and margin for mobile. Set grid to 1 column on small screens. */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 md: gap-32 mb-20 md:mb-40 items-center">
            {/* Left Side - Image */}
            <div className="relative mx-auto w-full max-w-md lg: max-w-lg">
              {/* Simple floating border */}
              <div className="absolute -top-3 -left-3 w-full h-full border border-neutral-300 dark:border-neutral-700 transition-all duration-500"></div>

              {/* Image container */}
              <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                <img
                  src="/hans-about-ThArMNlV.jpg"
                  alt="Artist Portrait"
                  className="w-full h-full object-cover transition-all duration-700"
                />
              </div>

              {/* Simple badge */}
              <div className="absolute md:-bottom-6 -bottom-12 md:-right-6 -right-2 bg-neutral-900 dark:bg-white text-white dark:text-black p-4 md:p-8">
                <div className="text-3xl md:text-5xl font-light mb-1">Artist</div>
                <div className="text-[10px] tracking-[0.3em] uppercase opacity-90">
                  Hans Yaeggy
                </div>
              </div>
            </div>

            {/* Right Side - Content - YOUR ORIGINAL CONTENT */}
            <div className="flex flex-col justify-center space-y-6 md:space-y-8">
              <div>
                {/* MODIFIED:  Reduced text-4xl to text-3xl for mobile */}
                <h2 className="text-3xl md:text-4xl font-extralight mb-4 md:mb-6 leading-tight">
                  Collecting the World in Watercolor — Moments That Speak to the Soul
                </h2>
                <div className="w-16 md:w-24 h-px bg-neutral-900 dark:bg-white mb-6 md:mb-6"></div>
              </div>

              {/* SHORTENED BIOGRAPHY CONTENT */}
              <div className="space-y-3 text-base md:text-lg font-light leading-relaxed text-neutral-600 dark:text-neutral-400">
                <p>
                  Captain Hans Yaeggy is a Guatemalan-born airline captain and watercolor artist whose work lives at the intersection of detail and wonder.
                </p>
                <p>
                  At sixteen, he discovered how color can hold what words often miss—emotion, atmosphere, and the quiet meaning of a moment.
                </p>
                <p>
                  Years of flying and traveling shaped his signature approach: he collects places, as stories—streets, and landscapes translated into pigment with intention and restraint.
                </p>
                <p>
                  His journey began in Guatemala City, where his father made his first flight lessons possible. While learning aviation, Hans also began learning a second language—the language of watercolor—one that speaks directly to the soul and invites gratitude and awe.
                </p>
                <p>
                  Today, he continues to fly professionally while creating watercolors inspired by the cultures and corners of the world. Each piece is designed to pause time for a heartbeat—capturing mood, movement, and a gentle energy that lingers. His works are held in private collections and shared through select private exhibitions as distinctive, one-of-a-kind pieces.
                </p>
              </div>
            </div>
          </div>

          {/* Redesigned Vision, Creation, Connection Section - Compact Version */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-16 md:mb-32">
            {/* Vision Card */}
            <div className="group relative bg-white dark:bg-black p-8 md:p-10 transition-all duration-500 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-900 shadow-sm hover:shadow-md">
              <div className="absolute top-6 right-6 text-neutral-400 dark:text-neutral-800 group-hover:text-neutral-500 dark:group-hover:text-neutral-700 group-hover:scale-110 transition-all duration-700 opacity-60">
                <Eye size={64} strokeWidth={0.5} />
              </div>
              <span className="text-[9px] tracking-[0.4em] uppercase text-neutral-400 mb-6 block font-medium">01 — Purpose</span>
              <h3 className="text-2xl font-extralight mb-6 tracking-widest uppercase">Vision</h3>
              <div className="w-8 h-[1px] bg-neutral-900 dark:bg-white mb-8 group-hover:w-16 transition-all duration-700 ease-in-out"></div>
              <p className="text-sm md:text-base font-light leading-relaxed text-neutral-600 dark:text-neutral-400 italic relative z-10">
                &ldquo;Every painting begins in reverence — an echo of God, the Great Creator, expressed through light, color, and meaning.&rdquo;
              </p>
            </div>

            {/* Creation Card */}
            <div className="group relative bg-white dark:bg-black p-8 md:p-10 transition-all duration-500 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-900 shadow-sm hover:shadow-md">
              <div className="absolute top-6 right-6 text-neutral-400 dark:text-neutral-800 group-hover:text-neutral-500 dark:group-hover:text-neutral-700 group-hover:scale-110 transition-all duration-700 opacity-60">
                <Palette size={64} strokeWidth={0.5} />
              </div>
              <span className="text-[9px] tracking-[0.4em] uppercase text-neutral-400 mb-6 block font-medium">02 — Process</span>
              <h3 className="text-2xl font-extralight mb-6 tracking-widest uppercase">Creation</h3>
              <div className="w-8 h-[1px] bg-neutral-900 dark:bg-white mb-8 group-hover:w-16 transition-all duration-700 ease-in-out"></div>
              <p className="text-sm md:text-base font-light leading-relaxed text-neutral-600 dark:text-neutral-400 italic relative z-10">
                &ldquo;Captures the mood of a moment and carries its emotion through color — so the painting speaks directly to your soul.&rdquo;
              </p>
            </div>

            {/* Connection Card */}
            <div className="group relative bg-white dark:bg-black p-8 md:p-10 transition-all duration-500 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-900 shadow-sm hover:shadow-md">
              <div className="absolute top-6 right-6 text-neutral-400 dark:text-neutral-800 group-hover:text-neutral-500 dark:group-hover:text-neutral-700 group-hover:scale-110 transition-all duration-700 opacity-60">
                <Heart size={64} strokeWidth={0.5} />
              </div>
              <span className="text-[9px] tracking-[0.4em] uppercase text-neutral-400 mb-6 block font-medium">03 — Impact</span>
              <h3 className="text-2xl font-extralight mb-6 tracking-widest uppercase">Connection</h3>
              <div className="w-8 h-[1px] bg-neutral-900 dark:bg-white mb-8 group-hover:w-16 transition-all duration-700 ease-in-out"></div>
              <p className="text-sm md:text-base font-light leading-relaxed text-neutral-600 dark:text-neutral-400 italic relative z-10">
                &ldquo;Art becomes real when color slips past the eyes and finds the spirit — when light and shadow whisper in a language without words.&rdquo;
              </p>
            </div>
          </div>

          {/* Philosophy Section */}
          <div className="relative border-2 border-neutral-900/20 dark:border-white/20 p-8 md:p-16 lg:p-20 bg-neutral-50 dark:bg-neutral-900">
            {/* MODIFIED: Reduced corner border size for mobile */}
            <div className="absolute top-0 left-0 w-10 h-10 md:w-20 md:h-20 border-t-2 border-l-2 md:border-t-4 md:border-l-4 border-neutral-900 dark:border-white"></div>
            <div className="absolute bottom-0 right-0 w-10 h-10 md:w-20 md:h-20 border-b-2 border-r-2 md:border-b-4 md:border-r-4 border-neutral-900 dark:border-white"></div>

            <div className="max-w-4xl mx-auto text-center">
              {/* MODIFIED: Reduced text-7xl to text-5xl for mobile */}
              <div className="text-5xl md:text-7xl font-serif text-neutral-900 dark:text-white leading-none mb-4 md:mb-8">
                &ldquo;
              </div>
              {/* MODIFIED: Reduced text-3xl to text-xl for mobile */}
              <blockquote className="text-xl md:text-3xl font-extralight leading-relaxed mb-6 md:mb-8 text-neutral-700 dark:text-neutral-300">
                Art is not what you see, but what you makes others feel. Every painting is a journey into the depths of a human spirit!
              </blockquote>
              <div className="w-24 h-px bg-neutral-900 dark:bg-white mx-auto mb-6"></div>
              <cite className="text-sm tracking-[0.3em] uppercase text-neutral-500 dark:text-neutral-400 not-italic">
                My Creative Philosophy
              </cite>
            </div>
          </div>

          {/* Final Connection Quote */}
          <div className="mt-16 md:mt-32 max-w-4xl mx-auto text-center border-t border-neutral-200 dark:border-neutral-800 pt-16">
            <p className="text-xl md:text-2xl font-extralight leading-relaxed text-neutral-700 dark:text-neutral-300 italic px-4">
              &ldquo;Connection happens when light and shadow whisper in a language without words, and something inside the viewer is gently, permanently moved.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
