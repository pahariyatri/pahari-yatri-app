import WhatIsPahariYatri from "@/components/WhatIsPahariYatri";
import HeroBanner from "@/components/HeroBanner";

import keystaticConfig from "@/keystatic.config";
import { createReader } from "@keystatic/core/reader";
import FinalCTA from "@/components/FinalCTA";
import HiddenTrails from "@/components/HiddenTrails";
import LegendsAndCulture from "@/components/LegendsAndCulture";
import ManifestoSection from "@/components/Manifesto";
import BookCardLayout from "@/components/BookCardLayout";
import FilmsSection from "@/components/FilmsSection";

import { getVideoObjectSchema } from "@/lib/schema";
import siteMetadata from "@/data/siteMetadata";
import { execFileSync } from "node:child_process";

const reader = createReader(process.cwd(), keystaticConfig);

// The hero banner has no editable date field in Keystatic, and the schema
// previously fell back to `new Date()` — a fresh, meaningless "uploadDate"
// on every render. The banner's own last real commit is a truthful stand-in,
// same approach as `lastModifiedFor` in app/sitemap.ts.
function bannerUploadDate(): string | undefined {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%aI", "--", "data/banners/"],
      { cwd: process.cwd(), encoding: "utf8" }
    ).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

// The homepage is the only route with no page-level metadata, so it fell
// through to the root layout's `alternates.canonical: "./"` default —
// which resolves to /index for this specific route instead of /, a real,
// live self-canonical bug (every other page sets its own canonical
// explicitly and is unaffected). Set it explicitly here instead, matching
// every other page's pattern.
export async function generateMetadata() {
  return {
    // Explicit absolute URL — Next's own metadata serializer normalizes
    // away a bare trailing slash on the origin regardless of how this is
    // written, so the exact form here doesn't matter; what matters is that
    // it's siteUrl itself, not the "./" relative resolution that produced
    // /index.
    alternates: { canonical: siteMetadata.siteUrl },
  };
}

export default async function Home() {
  const heroBanner = await reader.singletons.banners.readOrThrow();
  const videoSchema = heroBanner
    ? getVideoObjectSchema(heroBanner, siteMetadata.siteUrl, bannerUploadDate())
    : null;

  return (
    <div className="min-h-screen">
      {videoSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
        />
      )}
      {/* <ScarcityStrip /> */}
      {heroBanner && (
        <HeroBanner
          title={heroBanner.title}
          description={heroBanner.description}
          buttonText={"Open the Library"}
          buttonLink="/library"
          secondaryText={"Become a Yatri"}
          secondaryLink="/apply"
          media={heroBanner.media || "/static/videos/default-banner.mp4"}
        />
      )}
      {/* ✨ Content Section BELOW the video */}
      {/* <div className="rounded-t-3xl shadow-lg">
        <div className="max-w-4xl mx-auto px-2 py-4 text-center">
          <h1 className="text-4xl sm:text-6xl md:text-6xl lg:text-7xl font-bold font-brandSerif mb-8 text-white animate-fade-in-up">
            Be a Yatri
          </h1>
        </div>
      </div> */}
      {/* Answer-first identity block right under the hero: the plain
          sentence search engines and AI assistants should quote. */}
      <div className="relative bg-background">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
        <WhatIsPahariYatri source="home" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28" />
      </div>
      <BookCardLayout />
      <LegendsAndCulture />

      <HiddenTrails id="hidden-trails" />
      <FilmsSection />
      {/* <ManifestoSection /> */}

      <FinalCTA />
      {/* <ProgressRail sections={['hero-banner', 'manifesto', 'legends-culture', 'yatri-way', 'insights']} /> */}
    </div>
  );
}
