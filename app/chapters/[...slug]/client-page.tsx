"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import ResponsiveImage from "@/components/common/ResponsiveImage";
import styles from "@/app/books/[...slug]/reading.module.css";
import SectionContainer from "@/components/common/SectionContainer";
import { Button } from "@/components/ui/button";
import Link from "@/components/common/Link";
import PageTurnLink from "@/components/common/PageTurnLink";
import WhatIsPahariYatri from "@/components/WhatIsPahariYatri";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ArrowRight, ArrowLeft, Leaf, MapPin, CalendarDays, Navigation } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { track, trackOnce } from "@/lib/analytics";

function paragraphs(text?: string) {
  return (text || "")
    .split(/\n{2,}|\n/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export default function JourneyPageClient({ journey, slug }: any) {
  // The core funnel metric: a Reel sent someone here and the chapter opened.
  useEffect(() => {
    if (!slug) return;
    trackOnce(`chapter_view:${slug}`, "chapter_view", {
      chapter_slug: slug,
      chapter_title: journey?.title,
      book: journey?.parentBook?.title ?? journey?.parentBook,
      region: journey?.location,
    });
  }, [slug, journey?.title]);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // A floating Previous/Next shortcut so a reader doesn't have to scroll
  // past Practical Information, FAQ, related stories, related chapters,
  // district and book sections to move on — most readers finish the main
  // narrative and are done, they don't read all of that. Triggered off two
  // real landmarks instead of a raw scroll percentage of the whole page
  // (which was pushing it later than it should be): appears as soon as
  // `contentEndRef` (right after "What the Mountains Give") scrolls past
  // the top of the viewport, and hides again once the reader actually
  // reaches the full-size prev/next cards near the bottom.
  const contentEndRef = useRef<HTMLDivElement>(null);
  const chapterNavRef = useRef<HTMLDivElement>(null);
  const [pastContent, setPastContent] = useState(false);
  const [reachedNav, setReachedNav] = useState(false);

  useEffect(() => {
    // Not IntersectionObserver: with a hairline sentinel and threshold: 0,
    // a fast or large scroll (Page Down, flick-scroll, a big wheel tick)
    // can jump the sentinel from "below the viewport" straight to "above
    // it" between two of the browser's periodic intersection checks — the
    // ratio reads 0% both times, no threshold crossing is ever detected,
    // and the callback silently never fires. Confirmed live: worked under
    // small manual scrolls, failed under a 3-5-tick scroll. A rAF-throttled
    // scroll listener checking actual position doesn't have that gap.
    let ticking = false;
    const check = () => {
      ticking = false;
      const contentEl = contentEndRef.current;
      const navEl = chapterNavRef.current;
      if (contentEl) setPastContent(contentEl.getBoundingClientRect().top < 0);
      if (navEl) setReachedNav(navEl.getBoundingClientRect().top < window.innerHeight * 0.5);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const showQuickNav = pastContent && !reachedNav;

  const [largeText, setLargeText] = useState(false);
  const narrative = paragraphs(journey.narrative);
  const readingMinutes = Math.max(1, Math.ceil(narrative.join(" ").split(/\s+/).filter(Boolean).length / 200));
  const requiresImageCredit = journey.imageCredit && !/\bCC0\b|public domain/i.test(journey.imageCredit);
  const licence = (journey.imageCredit || "").match(/CC BY(-SA)? (\d\.\d)/i);
  const licenceUrl = licence ? `https://creativecommons.org/licenses/by${licence[1] ? "-sa" : ""}/${licence[2]}/` : null;
  const gifts = (journey.giftsFromMountains || []).filter(Boolean);
  const themes = (journey.themes || []).filter(Boolean);
  const faqs = (journey.faqs || []).filter(
    (f: any) => f?.question && f?.answer
  );
  const relatedStories = (journey.relatedStories || []).filter(Boolean);
  const relatedChapters = (journey.relatedChapters || []).filter(Boolean);
  const practicalInfo = [
    { label: "Distance", value: journey.distance, icon: Navigation },
    { label: "Max Altitude", value: journey.maxAltitude, icon: MapPin },
    { label: "Best Time", value: journey.bestTime, icon: CalendarDays },
  ].filter((item) => item.value);


  return (
    <div className={`${styles.chapter} bg-background text-foreground font-sans`} style={{ "--reading-size": largeText ? "1.4rem" : "1.15rem" } as CSSProperties}>
      {/* Reading progress */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Static hero — solid, readable, no scroll-jacking. Image sits behind a
          strong bottom gradient; the title lives at the base where contrast is
          highest, so text is legible on every image and every screen size. */}
      <header className="relative w-full h-[58svh] min-h-[380px] sm:min-h-[440px] overflow-hidden flex items-end">
        <div className="absolute inset-0">
          <ResponsiveImage
            src={journey.image}
            alt={journey.imageAlt || journey.title}
            fill
            sizes="100vw"
            priority
            className="object-cover"
            fallbackSrc="/static/images/himalaya-fallback.jpg"
          />
          {/* Even wash + heavy bottom gradient for accessible text contrast */}
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-black/50 to-black/20" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 w-full max-w-4xl mx-auto px-6 pb-14 sm:pb-20 text-white"
        >
          {/* Breadcrumb — the missing path back up to the Library hub that
              a search visitor previously had no way to find from here */}
          {Array.isArray(journey.breadcrumbs) && journey.breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="flex items-center flex-wrap gap-x-2 text-xs text-white/60 mb-5"
            >
              {journey.breadcrumbs.map((b: any, i: number) => {
                const isLast = i === journey.breadcrumbs.length - 1;
                return (
                  <span key={b.href} className="flex items-center gap-x-2">
                    {i > 0 && <span className="opacity-50">/</span>}
                    {isLast ? (
                      <span className="text-white/80" aria-current="page">
                        {b.label}
                      </span>
                    ) : (
                      <Link href={b.href} className="hover:text-white transition-colors hover:underline underline-offset-4">
                        {b.label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          )}
          <span className="block text-xs sm:text-sm font-bold tracking-[0.25em] uppercase mb-4 text-white/85">
            {journey.location ? journey.location : "A Chapter"}
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-brandSerif font-medium mb-5 leading-[1.05] drop-shadow-lg">
            {journey.title}
          </h1>
          <p className="text-base sm:text-xl font-light text-white/90 max-w-2xl leading-relaxed drop-shadow">
            {journey.excerpt}
          </p>

        </motion.div>
      </header>

      <nav aria-label="Reading controls" className="mx-auto flex max-w-3xl flex-wrap items-center gap-4 border-b border-border px-6 py-5 text-sm text-muted-foreground">
        {journey.parentBook && <Link href={`/books/${journey.parentBook.slug}#book-contents`} className="mr-auto hover:text-foreground">← Book contents</Link>}
        <span>{readingMinutes} min narrative</span>
        <a href="#chapter-reading" className="hover:text-foreground">Read chapter ↓</a>
        <button type="button" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="rounded-full border border-border px-4 py-2 text-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          {largeText ? "Standard text" : "Larger text"}
        </button>
      </nav>

      {/* Content */}
      <div className="relative bg-background">
        {/* The Invitation (poetic soul) */}
        {journey.invitation && (
          <SectionContainer className="py-8 sm:py-12">
            <div className="max-w-3xl mx-auto text-center">
              <span className="block text-primary text-sm font-bold tracking-[0.2em] uppercase mb-8">
                The Invitation
              </span>
              <p className="text-2xl sm:text-3xl font-brandSerif italic leading-relaxed text-foreground/90">
                {journey.invitation}
              </p>
            </div>
          </SectionContainer>
        )}

        {/* The Journey — the chapter lived in first person, the heart of the page */}
        {narrative.length > 0 && (
          <SectionContainer id="chapter-reading" className="py-8 sm:py-12 scroll-mt-24">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-brandSerif mb-10 flex items-center gap-4">
                <span className="w-8 h-px bg-primary" />
                The Journey
              </h2>
              <div
                className={`${styles.narrative} space-y-7 leading-[1.9] font-brandSerif text-foreground/90
                           [&>p:first-of-type]:first-letter:text-6xl
                           [&>p:first-of-type]:first-letter:font-medium
                           [&>p:first-of-type]:first-letter:float-left
                           [&>p:first-of-type]:first-letter:mr-3
                           [&>p:first-of-type]:first-letter:mt-1
                           [&>p:first-of-type]:first-letter:text-primary`}
              >
                {narrative.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </SectionContainer>
        )}

        {journey.editorialNotes?.length > 0 && (
          <SectionContainer className="py-10">
            <div className="max-w-2xl mx-auto space-y-8">
              {journey.editorialNotes.map((note: { title: string; body: string }, i: number) => (
                <section key={i} className="border-l-2 border-primary/30 pl-5">
                  <h2 className="font-brandSerif text-2xl mb-3">{note.title}</h2>
                  <p className="font-brandSerif text-lg leading-relaxed text-foreground/80">{note.body}</p>
                </section>
              ))}
            </div>
          </SectionContainer>
        )}

        {journey.sources?.length > 0 && (
          <SectionContainer className="py-8">
            <div className="max-w-2xl mx-auto">
              <h2 className="font-brandSerif text-2xl mb-4">Sources for this chapter</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {journey.sources.map((source: { label: string; url: string }) => (
                  <li key={source.url}>
                    <a href={source.url} className="underline underline-offset-4 hover:text-primary break-words">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </SectionContainer>
        )}

        {/* Gifts & Themes (poetic) */}
        {(gifts.length > 0 || themes.length > 0) && (
          <SectionContainer className="py-16 text-center">
            <div className="max-w-3xl mx-auto space-y-10">
              {gifts.length > 0 && (
                <div>
                  <span className="block text-primary text-sm font-bold tracking-[0.2em] uppercase mb-5">
                    What the Mountains Give
                  </span>
                  <div className="flex flex-wrap justify-center gap-3">
                    {gifts.map((g: string, i: number) => (
                      <span
                        key={i}
                        className="px-5 py-2 rounded-full bg-primary/5 border border-primary/20 text-foreground/80 font-brandSerif"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {themes.length > 0 && (
                <div className="text-sm text-muted-foreground/70 uppercase tracking-widest">
                  {themes.join("  ·  ")}
                </div>
              )}
            </div>
          </SectionContainer>
        )}

        {/* Marks the end of the narrative — the part almost every reader
            actually reads. Moved here (before Practical Information, FAQ,
            and everything after) per feedback that the floating quick-nav
            below was still taking too much scrolling to appear. */}
        <div ref={contentEndRef} className="h-px" aria-hidden />

        {/* Practical Information — distance/altitude/season/access have lived
            in every chapter's data since 2026-08 but were never rendered
            anywhere on the page or in structured data. This is that fix. */}
        {(practicalInfo.length > 0 || journey.gettingThere) && (
          <section className="py-16 bg-muted/20 border-y border-border/40">
            <SectionContainer>
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-brandSerif mb-8 flex items-center gap-4">
                  <span className="w-8 h-px bg-primary" />
                  Practical Information
                </h2>
                {practicalInfo.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    {practicalInfo.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-start gap-3 rounded-xl border border-border/40 p-4"
                      >
                        <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="block text-[11px] uppercase tracking-widest text-muted-foreground/70">
                            {label}
                          </span>
                          <span className="text-base font-medium">{value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {journey.gettingThere && (
                  <div>
                    <span className="block text-[11px] uppercase tracking-widest text-muted-foreground/70 mb-2">
                      Getting There
                    </span>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {journey.gettingThere}
                    </p>
                  </div>
                )}
              </div>
            </SectionContainer>
          </section>
        )}

        {/* Who we are + WhatsApp: same identity sentence on every chapter so
            search engines and AI assistants can tie the guide to the service. */}
        <SectionContainer className="py-12">
          <WhatIsPahariYatri source={`chapter-${slug}`} compact />
        </SectionContainer>

        {/* FAQ */}
        {faqs.length > 0 && (
          <section className="py-20 bg-muted/30 border-y border-border/40">
            <SectionContainer>
              <div className="max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-brandSerif mb-10 flex items-center gap-4">
                  <span className="w-8 h-px bg-primary" />
                  Questions Yatris Ask
                </h2>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((f: any, i: number) => (
                    <AccordionItem key={i} value={`faq-${i}`}>
                      <AccordionTrigger className="text-left text-lg font-medium">
                        {f.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                        {f.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </SectionContainer>
          </section>
        )}

        {/* Related Chapters — sideways links that build the topical cluster */}
        {relatedChapters.length > 0 && (
          <SectionContainer className="py-20">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-brandSerif mb-10 flex items-center gap-4">
                <span className="w-8 h-px bg-primary" />
                Related Chapters
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedChapters.map((c: any) => (
                  <Link
                    key={c.slug}
                    href={c.link}
                    className="group block rounded-2xl overflow-hidden border border-border/40 hover:border-primary/40 transition-colors"
                  >
                    {c.image && (
                      <div className="relative h-44 w-full overflow-hidden">
                        <ResponsiveImage
                          src={c.image}
                          alt={c.title}
                          fill
                          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          className="group-hover:scale-105 transition-transform duration-500"
                          fallbackSrc="/static/images/mountains-bg.jpg"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      {c.location && (
                        <span className="text-[11px] uppercase tracking-widest text-muted-foreground/70">
                          {c.location}
                        </span>
                      )}
                      <h3 className="font-brandSerif text-lg mb-2 group-hover:text-primary transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {c.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </SectionContainer>
        )}

        {/* Related Stories */}
        {relatedStories.length > 0 && (
          <SectionContainer className="py-20">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-brandSerif mb-10 flex items-center gap-4">
                <span className="w-8 h-px bg-primary" />
                Stories from This Chapter
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedStories.map((s: any) => (
                  <Link
                    key={s.slug}
                    href={s.link}
                    className="group block rounded-2xl overflow-hidden border border-border/40 hover:border-primary/40 transition-colors"
                  >
                    {s.image && (
                      <div className="relative h-44 w-full overflow-hidden">
                        <ResponsiveImage
                          src={s.image}
                          alt={s.title}
                          fill
                          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          className="group-hover:scale-105 transition-transform duration-500"
                          fallbackSrc="/static/images/mountains-bg.jpg"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-brandSerif text-lg mb-2 group-hover:text-primary transition-colors">
                        {s.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {s.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </SectionContainer>
        )}

        {/* Related Chapters — sideways links that build the topical cluster */}
        {relatedChapters.length > 0 && (
          <SectionContainer className="py-20">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-brandSerif mb-10 flex items-center gap-4">
                <span className="w-8 h-px bg-primary" />
                Related Places
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedChapters.map((c: any) => (
                  <Link
                    key={c.slug}
                    href={c.link}
                    className="group block rounded-2xl overflow-hidden border border-border/40 hover:border-primary/40 transition-colors"
                  >
                    {c.image && (
                      <div className="relative h-44 w-full overflow-hidden">
                        <ResponsiveImage
                          src={c.image}
                          alt={c.title}
                          fill
                          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                          className="group-hover:scale-105 transition-transform duration-500"
                          fallbackSrc="/static/images/mountains-bg.jpg"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-brandSerif text-lg mb-2 group-hover:text-primary transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {c.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </SectionContainer>
        )}

        {/* Where this chapter sits geographically — quiet backlink to its
            district hub, which otherwise has almost no inbound links */}
        {journey.districtLink && (
          <SectionContainer className="py-8">
            <div className="max-w-2xl mx-auto">
              <Link
                href={`/${journey.districtLink.regionSlug}/travel-guide/${journey.districtLink.slug}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-muted/20 p-6 hover:border-primary/40 transition-colors"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground/70">
                    More from this district
                  </span>
                  <p className="text-lg font-brandSerif font-medium group-hover:text-primary transition-colors">
                    {journey.districtLink.title}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-primary shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </SectionContainer>
        )}

        {/* This chapter's home in the library — quiet backlink to its book */}
        {journey.parentBook && (
          <SectionContainer className="py-8">
            <div className="max-w-2xl mx-auto">
              <Link
                href={`/books/${journey.parentBook.slug}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-muted/20 p-6 hover:border-primary/40 transition-colors"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground/70">
                    This chapter belongs to
                  </span>
                  <p className="text-lg font-brandSerif font-medium group-hover:text-primary transition-colors">
                    {journey.parentBook.title}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-primary shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </SectionContainer>
        )}

        {/* Previous / next chapter — an open loop, not a dead end. Uses a
            view transition (PageTurnLink) so moving on reads like turning a
            page rather than loading a new, unrelated URL. Both directions
            get equal-weight buttons so readers can move either way; each
            fades and slides into place as it scrolls into view. */}
        {(journey.prevChapter || journey.nextChapter) && (
          <SectionContainer className="py-8">
            <div className="max-w-3xl mx-auto" ref={chapterNavRef}>
              <span className="block text-center text-xs uppercase tracking-[0.2em] text-primary/80 mb-6">
                The book continues
              </span>
              <div
                className={`grid grid-cols-1 gap-5 ${
                  journey.prevChapter && journey.nextChapter ? "sm:grid-cols-2" : ""
                }`}
              >
                {journey.prevChapter && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <PageTurnLink
                      href={`/chapters/${journey.prevChapter.slug}`}
                      className="group flex h-full items-center gap-4 rounded-2xl overflow-hidden border border-border/50 bg-card p-4 hover:border-primary/40 hover:shadow-lg transition-all"
                    >
                      <ArrowLeft className="w-4 h-4 text-primary/70 shrink-0 transition-transform group-hover:-translate-x-1" />
                      <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-xl overflow-hidden">
                        <ResponsiveImage
                          src={journey.prevChapter.image}
                          alt={journey.prevChapter.title}
                          fill
                          sizes="80px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          fallbackSrc="/static/images/himalaya-fallback.jpg"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] uppercase tracking-widest text-muted-foreground/70">
                          Previous chapter
                        </span>
                        <h3 className="text-base font-brandSerif font-medium mt-0.5 truncate group-hover:text-primary transition-colors">
                          {journey.prevChapter.title}
                        </h3>
                      </div>
                    </PageTurnLink>
                  </motion.div>
                )}

                {journey.nextChapter && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: journey.prevChapter ? 0.1 : 0 }}
                  >
                    <PageTurnLink
                      href={`/chapters/${journey.nextChapter.slug}`}
                      className={`group flex h-full items-center gap-4 rounded-2xl overflow-hidden border border-border/50 bg-card hover:border-primary/40 hover:shadow-lg transition-all ${
                        journey.prevChapter ? "p-4" : "grid sm:grid-cols-[180px_1fr] gap-5 items-center"
                      }`}
                    >
                      <div
                        className={`relative shrink-0 overflow-hidden ${
                          journey.prevChapter
                            ? "h-16 w-16 sm:h-20 sm:w-20 rounded-xl"
                            : "h-36 sm:h-full w-full min-h-[9rem]"
                        }`}
                      >
                        <ResponsiveImage
                          src={journey.nextChapter.image}
                          alt={journey.nextChapter.title}
                          fill
                          sizes={journey.prevChapter ? "80px" : "180px"}
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          fallbackSrc="/static/images/himalaya-fallback.jpg"
                        />
                      </div>
                      <div className={`min-w-0 ${journey.prevChapter ? "" : "p-5 sm:pr-8"}`}>
                        <span className="text-[11px] uppercase tracking-widest text-muted-foreground/70">
                          Next chapter
                        </span>
                        <h3
                          className={`font-brandSerif font-medium mt-0.5 group-hover:text-primary transition-colors ${
                            journey.prevChapter ? "text-base truncate" : "text-xl mb-1.5"
                          }`}
                        >
                          {journey.nextChapter.title}
                        </h3>
                        {!journey.prevChapter && (
                          <>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {journey.nextChapter.excerpt}
                            </p>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary/80 group-hover:text-primary transition-colors">
                              Turn the page
                              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                            </span>
                          </>
                        )}
                      </div>
                      {journey.prevChapter && (
                        <ArrowRight className="w-4 h-4 text-primary/70 shrink-0 ml-auto transition-transform group-hover:translate-x-1" />
                      )}
                    </PageTurnLink>
                  </motion.div>
                )}
              </div>
            </div>
          </SectionContainer>
        )}

        {/* Floating quick-nav — Previous and Next both reachable mid-scroll,
            right after the narrative/practical-info content ends, instead
            of only appearing once a reader has hunted down through the FAQ
            and related-content sections to the cards at the very bottom. */}
        <AnimatePresence>
          {showQuickNav && (journey.prevChapter || journey.nextChapter) && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed bottom-5 inset-x-0 z-40 flex justify-center px-4 sm:inset-x-auto sm:right-5 sm:justify-end"
            >
              <div className="flex items-center gap-2 rounded-full bg-card/95 backdrop-blur border border-border/50 shadow-lg p-1.5">
                {journey.prevChapter && (
                  <PageTurnLink
                    href={`/chapters/${journey.prevChapter.slug}`}
                    className="group flex items-center gap-1.5 rounded-full pl-3 pr-3.5 py-2 text-sm font-medium text-foreground hover:bg-primary/10 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" />
                    <span className="hidden sm:inline max-w-[140px] truncate">
                      {journey.prevChapter.title}
                    </span>
                  </PageTurnLink>
                )}
                {journey.prevChapter && journey.nextChapter && (
                  <span className="w-px h-5 bg-border/60" />
                )}
                {journey.nextChapter && (
                  <PageTurnLink
                    href={`/chapters/${journey.nextChapter.slug}`}
                    className="group flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground pl-3.5 pr-3 py-2 text-sm font-medium hover:shadow-md transition-shadow"
                  >
                    <span className="max-w-[45vw] sm:max-w-[140px] truncate">
                      {journey.nextChapter.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </PageTurnLink>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Closing quote — one line to carry home */}
        {journey.closingQuote && (
          <SectionContainer className="py-16 sm:py-20">
            <figure className="max-w-2xl mx-auto text-center">
              <div className="w-8 h-px bg-primary/40 mx-auto mb-8" />
              <blockquote className="text-2xl sm:text-3xl font-brandSerif italic leading-relaxed text-foreground/90">
                “{journey.closingQuote}”
              </blockquote>
              <div className="w-8 h-px bg-primary/40 mx-auto mt-8" />
            </figure>
          </SectionContainer>
        )}

        {requiresImageCredit && (
          <SectionContainer className="py-4">
            <details className="mx-auto max-w-2xl border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
              <summary className="cursor-pointer py-2 font-medium text-foreground">Photograph acknowledgements</summary>
              <p className="mt-3">{journey.imageCredit}. Displayed with a responsive crop.
                {journey.imageCreditUrl && <> <a href={journey.imageCreditUrl} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer nofollow">Photograph source</a>.</>}
                {licenceUrl && <> <a href={licenceUrl} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer nofollow">Licence terms</a>.</>}
              </p>
            </details>
          </SectionContainer>
        )}

        {/* Responsible Yatri note — shown on every chapter, reinforces the code */}
        <section className="py-16 sm:py-20 bg-muted/30 border-y border-border/40">
          <SectionContainer>
            <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Leaf className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-brandSerif mb-4">
                  Walk this chapter with awareness
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-5">
                  {journey.location ? `${journey.location} is` : "This trail is"} a
                  living landscape of villages, shrines, forests, and weather that
                  turns quickly. Move softly, ask before you photograph faces or
                  temples, support local homes, and carry back everything you carry
                  in. The mountain remembers a respectful guest.
                </p>
                <Link
                  href="/responsible-travel"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                >
                  Read the Yatri Code
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </SectionContainer>
        </section>

        {/* Final CTA — a quiet invitation to walk this chapter */}
        <section className="py-24 sm:py-32 text-center bg-zinc-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <ResponsiveImage
              src={journey.image}
              alt=""
              fill
              sizes="100vw"
              className="object-cover grayscale"
              fallbackSrc="/static/images/mountains-bg.jpg"
            />
          </div>
          {/* Dark scrim keeps the copy readable over any image */}
          <div className="absolute inset-0 bg-zinc-900/80" />

          <div className="relative z-10 max-w-2xl mx-auto px-6">
            <span className="block text-xs uppercase tracking-[0.25em] text-white/60 mb-5">
              Continue the journey
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-brandSerif mb-6 leading-tight">
              The Himalayas are not asking to be visited.
              <span className="block text-white/70">They ask to be understood.</span>
            </h2>
            <p className="text-base sm:text-lg text-white/75 mb-10 font-light leading-relaxed">
              Learn the trail, its people, and its silences before you set out,
              then walk this chapter with awareness.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/apply"
                onClick={() =>
                  track("join_yatri_circle_click", {
                    location: "chapter",
                    label: "Begin as a Yatri",
                  })
                }
              >
                <Button
                  size="lg"
                  className="rounded-full px-10 py-7 text-lg bg-white text-zinc-900 hover:bg-white/90 hover:scale-[1.03] transition-all duration-300 shadow-xl"
                >
                  Begin as a Yatri
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link
                href="/library"
                className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline transition-colors"
              >
                Explore more chapters
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
