import { notFound } from "next/navigation";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";
import siteMetadata from "@/data/siteMetadata";
import { markdownToHtml, demoteHeadings } from "@/lib/markdown";
import { resolveImage } from "@/lib/images";
import {
    getRegionSchema,
    getDestinationSchema,
    getPlaceSchema,
    getBlogPostingSchema
} from "@/lib/schema";

/** Real per-page OG image + canonical, instead of silently falling through to
 *  the root layout's homepage card (wrong URL, wrong image) — the bug that
 *  hit every destination and place page before this. */
function ogFor(pathname: string, title: string, description: string, image?: string | null) {
    const resolved = resolveImage(image);
    const absoluteImage = resolved.startsWith("http") ? resolved : `${siteMetadata.siteUrl}${resolved}`;
    return {
        alternates: { canonical: pathname },
        openGraph: {
            title,
            description,
            url: pathname,
            images: [{ url: absoluteImage, width: 1200, height: 630, alt: title }],
            type: "website" as const,
        },
        twitter: {
            card: "summary_large_image" as const,
            title,
            description,
            images: [absoluteImage],
        },
    };
}

const reader = createReader(process.cwd(), keystaticConfig);

/** Everything real that lives in one district — the "real link block" a
 *  district hub is actually for, instead of the fabricated boilerplate it
 *  carried before. Chapters and places declare their district explicitly
 *  (see keystatic.config.ts); stories are pulled in transitively through
 *  whichever chapter they belong to, since a story has no district of its
 *  own. */
async function getDistrictLinks(districtSlug: string, regionSlug: string) {
    const [allChapters, allPlaces, allStories, allDestinations] = await Promise.all([
        reader.collections.chapters.all(),
        reader.collections.places.all(),
        reader.collections.stories.all(),
        reader.collections.destinations.all(),
    ]);

    // A district also covers the towns inside it that have their own guide
    // (Kullu district includes Manali).
    const hubs = new Set([
        districtSlug,
        ...allDestinations.filter((d) => d.entry.parentDistrict === districtSlug).map((d) => d.slug),
    ]);

    const chapters = allChapters
        .filter((c) => hubs.has(c.entry.district as string))
        .map((c) => ({
            slug: c.slug,
            title: c.entry.title as string,
            excerpt: (c.entry.excerpt as string) || (c.entry.invitation as string) || "",
            location: (c.entry.location as string) || "",
        }));

    // Guard against a place whose district sits in a different region than
    // its own parentRegion — today there's only one region so this can't
    // actually happen, but the link below is built from regionSlug, and
    // without this check a future second region could silently 404.
    const places = allPlaces
        .filter((p) => p.entry.district === districtSlug && p.entry.parentRegion === regionSlug)
        .map((p) => ({
            slug: p.slug,
            title: p.entry.title as string,
        }));

    const chapterSlugs = new Set(chapters.map((c) => c.slug));
    const stories = allStories
        .filter((s) => s.entry.relatedChapter && chapterSlugs.has(s.entry.relatedChapter as string))
        .map((s) => ({
            slug: s.slug,
            title: s.entry.title as string,
        }));

    return { chapters, places, stories };
}

/** A place page's way back into the library: its district guide, any
 *  chapter that names the place (slug, title or location), and the other
 *  places in the same district. Before this, every place page was a dead
 *  end with no outgoing content links. */
async function getPlaceLinks(placeSlug: string, placeTitle: string, districtSlug: string | null, regionSlug: string) {
    const [district, allChapters, allPlaces] = await Promise.all([
        districtSlug ? reader.collections.destinations.read(districtSlug) : null,
        reader.collections.chapters.all(),
        reader.collections.places.all(),
    ]);

    const name = placeTitle.toLowerCase();
    const chapters = allChapters
        .filter((c) =>
            c.slug.includes(placeSlug) ||
            String(c.entry.title ?? "").toLowerCase().includes(name) ||
            String(c.entry.location ?? "").toLowerCase().includes(name))
        .map((c) => ({
            slug: c.slug,
            title: c.entry.title as string,
            excerpt: (c.entry.excerpt as string) || (c.entry.invitation as string) || "",
        }));

    const nearbyPlaces = districtSlug
        ? allPlaces
            .filter((p) => p.slug !== placeSlug && p.entry.district === districtSlug && p.entry.parentRegion === regionSlug)
            .map((p) => ({ slug: p.slug, title: p.entry.title as string }))
        : [];

    return {
        district: district && districtSlug ? { slug: districtSlug, title: district.title as string } : null,
        chapters,
        nearbyPlaces,
    };
}

export async function generateMetadata({ params }: any) {
    const { slug } = await params;
    if (!slug || slug.length === 0) return {};

    const regionSlug = slug[0];
    const region = await reader.collections.regions.read(regionSlug);
    if (!region) return {};

    if (slug.length === 1) {
        return {
            title: region.title,
            description: region.description,
            ...ogFor(`/${regionSlug}`, region.title, region.description || "", region.heroImage),
        };
    }

    if (slug.length === 2) {
        const type = slug[1];
        if (type === "travel-guide" || type === "places") {
            const title = type === "travel-guide" ? `Travel Guides | ${region.title}` : `Places | ${region.title}`;
            const description = type === "travel-guide"
                ? `Every district travel guide Pahari Yatri has published for ${region.title} — where to go and what it's actually like.`
                : `Every place Pahari Yatri has published for ${region.title}.`;
            return {
                title,
                description,
                ...ogFor(`/${regionSlug}/${type}`, title, description, region.heroImage),
                // The places index only lists noindexed place stubs.
                ...(type === "places" ? { robots: { index: false, follow: true } } : {}),
            };
        }
    }

    if (slug.length === 3) {
        const type = slug[1];
        const itemSlug = slug[2];
        const pathname = `/${regionSlug}/${type}/${itemSlug}`;

        if (type === "travel-guide") {
            const dest = await reader.collections.destinations.read(itemSlug);
            if (dest) {
                const title = `${dest.title} Travel Guide | ${region.title}`;
                // A district with no chapter, place or story is a ~160-word
                // stub. Keep it reachable but out of the index (and out of
                // sitemap.ts) until the library actually covers it.
                const links = await getDistrictLinks(itemSlug, regionSlug);
                // Places don't count: they are two-sentence stubs themselves
                // (noindexed below), so a district covered only by places is
                // still a stub.
                const isEmpty = links.chapters.length + links.stories.length === 0;
                return {
                    title,
                    description: dest.description,
                    ...ogFor(pathname, title, dest.description || "", dest.image),
                    ...(isEmpty ? { robots: { index: false, follow: true } } : {}),
                };
            }
        }
        if (type === "places") {
            const place = await reader.collections.places.read(itemSlug);
            if (place) {
                const title = `${place.title} | Places in ${region.title}`;
                // A place entry is a two-sentence description — on its own a
                // thin page. Keep it reachable (it links into the library)
                // but out of the index and sitemap.ts until places get a real
                // body field.
                return {
                    title,
                    description: place.description,
                    ...ogFor(pathname, title, place.description || "", place.image),
                    robots: { index: false, follow: true },
                };
            }
        }
        if (type === "stories") {
            const story = await reader.collections.stories.read(itemSlug);
            if (story) return { title: story.title, description: story.excerpt, ...ogFor(pathname, story.title, story.excerpt || "", (story as any).image) };
        }
    }

    return {};
}

import Image from "@/components/common/Image";
import Link from "next/link";
import SectionContainer from "@/components/common/SectionContainer";
import { ChevronRight, MapPin } from "lucide-react";

// Helper for Breadcrumbs. `href: null` renders a plain, non-clickable crumb —
// used for the "Guides"/"Places"/"Stories" middle crumb, which has no real
// page behind it yet (see Batch 7 in docs/reports/archive/2026-09/PAHARI_YATRI_SEO_REFACTOR_REPORT.md).
function Breadcrumbs({ items }: { items: { label: string, href: string | null }[] }) {
    return (
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground/60 mb-8 overflow-x-auto whitespace-nowrap pb-2 scrollbar-hide">
            {items.map((item, i) => (
                <div key={item.label} className="flex items-center">
                    {i > 0 && <ChevronRight className="w-3 h-3 mx-2 opacity-30" />}
                    {item.href ? (
                        <Link href={item.href} className="hover:text-primary transition-colors hover:underline decoration-primary/30 underline-offset-4">
                            {item.label}
                        </Link>
                    ) : (
                        <span>{item.label}</span>
                    )}
                </div>
            ))}
        </nav>
    );
}

export default async function Page({ params }: any) {
    const { slug } = await params;
    if (!slug || slug.length === 0) notFound();

    const regionSlug = slug[0];
    const region = await reader.collections.regions.read(regionSlug);
    if (!region) notFound();

    const siteUrl = siteMetadata.siteUrl;

    // 1. Region Page
    if (slug.length === 1) {
        const jsonLd = getRegionSchema({ ...region, slug: regionSlug }, siteUrl);
        const breadcrumbItems = [{ label: "Home", href: "/" }, { label: region.title, href: `/${regionSlug}` }];

        // Fetch children for navigation
        const destinations = (await reader.collections.destinations.all()).filter(d => d.entry.parentRegion === regionSlug);
        const places = (await reader.collections.places.all()).filter(p => p.entry.parentRegion === regionSlug);

        return (
            <main className="min-h-screen bg-background text-foreground">
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

                {/* Hero - Mobile First Optimized */}
                <div className="relative h-[65vh] md:h-[85vh] flex items-end overflow-hidden pt-40 md:pt-32">
                    <Image
                        src={resolveImage(region.heroImage)}
                        alt={region.title}
                        fill
                        sizes="100vw"
                        className="object-cover scale-105"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    <SectionContainer className="relative z-10 pb-16 md:pb-24">
                        <div className="mb-12">
                            <Breadcrumbs items={breadcrumbItems} />
                        </div>
                        <h1 className="text-[clamp(2.5rem,10vw,7rem)] font-brandSerif tracking-tighter leading-[0.9] mb-8 max-w-[90%]">
                            {region.title}
                        </h1>
                        <div className="border-l border-primary/30 pl-8 py-3">
                            <p className="text-lg md:text-xl font-light text-muted-foreground/90 max-w-2xl leading-relaxed">
                                {region.description}
                            </p>
                        </div>
                    </SectionContainer>
                </div>

                <SectionContainer className="py-16 md:py-32">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-24">
                        <div className="md:col-span-8">
                            <div className="prose prose-lg md:prose-2xl dark:prose-invert font-brandSerif mb-12">
                                <div data-rag-chunk="true">
                                    <p>{region.description}</p>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Bridge - Responsive Layout */}
                        <div className="md:col-span-4 space-y-16">
                            <div className="relative p-8 rounded-3xl border border-border bg-muted/30">
                                <div className="absolute -top-4 left-6 px-4 py-1 bg-primary text-primary-foreground text-[10px] uppercase tracking-widest font-bold rounded-full">
                                    Explore {region.title}
                                </div>
                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[10px] uppercase tracking-widest font-bold mb-6 text-muted-foreground">Detailed Guides</h4>
                                        <div className="grid grid-cols-1 gap-6">
                                            {destinations.map(d => (
                                                <Link key={d.slug} href={`/${regionSlug}/travel-guide/${d.slug}`} className="group block">
                                                    <span className="text-xl font-brandSerif group-hover:text-primary transition-colors flex items-center justify-between">
                                                        {d.entry.title}
                                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                                                    </span>
                                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{d.entry.description}</p>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] uppercase tracking-widest font-bold mb-6 text-muted-foreground">Entity Nodes</h4>
                                        <div className="grid grid-cols-1 gap-4">
                                            {places.map(p => (
                                                <Link key={p.slug} href={`/${regionSlug}/places/${p.slug}`} className="flex items-center gap-4 group">
                                                    <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                                                        <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                                                    </div>
                                                    <span className="text-sm font-medium group-hover:text-primary transition-colors">{p.entry.title}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </SectionContainer>
            </main>
        );
    }

    // 2. District-index pages: /{region}/travel-guide and /{region}/places.
    // These used to fall through to notFound() while still being linked
    // from every destination/place page's breadcrumb — a real dead end.
    // Building the actual index is cheaper than making the crumb text-only
    // everywhere, and it's a genuinely useful page: an index of every
    // published district guide / place in the region.
    if (slug.length === 2) {
        const type = slug[1];
        if (type !== "travel-guide" && type !== "places") notFound();

        const items = type === "travel-guide"
            ? (await reader.collections.destinations.all()).filter((d) => d.entry.parentRegion === regionSlug)
            : (await reader.collections.places.all()).filter((p) => p.entry.parentRegion === regionSlug);

        const heading = type === "travel-guide" ? "Travel Guides" : "Places";
        const indexBreadcrumbs = [
            { label: "Home", href: "/" },
            { label: region.title, href: `/${regionSlug}` },
            { label: heading, href: null },
        ];

        return (
            <main className="min-h-screen">
                <SectionContainer className="py-20 md:py-32 max-w-4xl">
                    <Breadcrumbs items={indexBreadcrumbs} />
                    <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-brandSerif mb-10 tracking-tighter leading-[0.9]">
                        {heading} — {region.title}
                    </h1>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {items.map((item) => (
                            <Link
                                key={item.slug}
                                href={type === "travel-guide" ? `/${regionSlug}/travel-guide/${item.slug}` : `/${regionSlug}/places/${item.slug}`}
                                className="block rounded-2xl border border-border/40 p-5 hover:border-primary/40 transition-colors"
                            >
                                <span className="font-brandSerif text-xl">{(item.entry as any).title}</span>
                                {(item.entry as any).description && (
                                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{(item.entry as any).description}</p>
                                )}
                            </Link>
                        ))}
                    </div>
                </SectionContainer>
            </main>
        );
    }

    // 3. Hierarchical Pages (Travel Guide / Places / Stories)
    if (slug.length === 3) {
        const type = slug[1];
        const itemSlug = slug[2];
        const breadcrumbItems = [
            { label: "Home", href: "/" },
            { label: region.title, href: `/${regionSlug}` },
            {
                label: type === "travel-guide" ? "Guides" : type === "places" ? "Places" : "Stories",
                // Stories has no /{region}/stories index page (canonical
                // story URLs are /stories/{slug}; the region-prefixed form
                // 301s away — see next.config.mjs), so that one crumb stays
                // plain text. travel-guide/places now have real index pages.
                href: type === "stories" ? null : `/${regionSlug}/${type}`,
            }
        ];

        if (type === "travel-guide") {
            const dest = await reader.collections.destinations.read(itemSlug);
            if (!dest || dest.parentRegion !== regionSlug) notFound();

            let contentHtml = "";
            try {
                if (typeof dest.content === "function") {
                    const raw = await dest.content();
                    const rawStr = typeof raw === "string" ? raw : String(raw ?? "");
                    contentHtml = rawStr ? demoteHeadings(markdownToHtml(rawStr)) : "";
                }
            } catch (e) { }

            const { chapters: districtChapters, places: districtPlaces, stories: districtStories } = await getDistrictLinks(itemSlug, regionSlug);

            const parentDistrict = dest.parentDistrict
                ? await reader.collections.destinations.read(dest.parentDistrict)
                : null;
            const districtHub = parentDistrict
                ? { slug: dest.parentDistrict as string, title: parentDistrict.title as string }
                : null;
            const jsonLd = getDestinationSchema({ ...dest, slug: itemSlug }, { ...region, slug: regionSlug }, siteUrl, districtHub);
            return (
                <main className="min-h-screen">
                    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                    <div className="relative h-[55vh] md:h-[75vh] flex items-end overflow-hidden pt-40 md:pt-32">
                        <Image src={resolveImage(dest.image)} alt={dest.title} fill sizes="100vw" priority className="object-cover scale-105" />
                        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background via-background/40 to-transparent" />
                        <SectionContainer className="relative pb-16">
                            <div className="mb-10">
                                <Breadcrumbs items={[...breadcrumbItems, ...(districtHub ? [{ label: districtHub.title, href: `/${regionSlug}/travel-guide/${districtHub.slug}` }] : []), { label: dest.title, href: `/${regionSlug}/travel-guide/${itemSlug}` }]} />
                            </div>
                            <h1 className="text-[clamp(3rem,9vw,6.5rem)] font-brandSerif mb-6 tracking-tighter leading-[0.9] max-w-4xl">
                                {dest.title}
                            </h1>
                        </SectionContainer>
                    </div>

                    <SectionContainer className="py-16 md:py-24 max-w-4xl">
                        <div className="prose prose-xl md:prose-2xl dark:prose-invert font-brandSerif mb-12 border-l-4 border-primary/20 pl-8">
                            <p className="leading-relaxed text-muted-foreground">{dest.description}</p>
                        </div>

                        <div className="prose prose-lg md:prose-xl dark:prose-invert font-sans mt-12">
                            {contentHtml && <div dangerouslySetInnerHTML={{ __html: contentHtml }} />}
                        </div>

                        {(districtChapters.length > 0 || districtPlaces.length > 0 || districtStories.length > 0) && (
                            <div className="mt-20 pt-12 border-t border-border/50">
                                <h2 className="text-2xl md:text-3xl font-brandSerif mb-8">
                                    {dest.title} in the library
                                </h2>
                                {districtChapters.length > 0 && (
                                    <div className="mb-10">
                                        <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">Chapters</h3>
                                        <ul className="grid sm:grid-cols-2 gap-3">
                                            {districtChapters.map((c) => (
                                                <li key={c.slug}>
                                                    <Link href={`/chapters/${c.slug}`} className="block rounded-xl border border-border/40 p-4 hover:border-primary/40 transition-colors">
                                                        <span className="font-brandSerif text-lg">{c.title}</span>
                                                        {c.excerpt && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.excerpt}</p>}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {districtPlaces.length > 0 && (
                                    <div className="mb-10">
                                        <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">Places</h3>
                                        <ul className="flex flex-wrap gap-3">
                                            {districtPlaces.map((p) => (
                                                <li key={p.slug}>
                                                    <Link href={`/${regionSlug}/places/${p.slug}`} className="inline-block rounded-full border border-border/40 px-4 py-2 text-sm hover:border-primary/40 hover:text-primary transition-colors">
                                                        {p.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {districtStories.length > 0 && (
                                    <div>
                                        <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">Stories</h3>
                                        <ul className="flex flex-wrap gap-3">
                                            {districtStories.map((s) => (
                                                <li key={s.slug}>
                                                    <Link href={`/stories/${s.slug}`} className="inline-block rounded-full border border-border/40 px-4 py-2 text-sm hover:border-primary/40 hover:text-primary transition-colors">
                                                        {s.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </SectionContainer>
                </main>
            );
        }

        if (type === "places") {
            const place = await reader.collections.places.read(itemSlug);
            if (!place || place.parentRegion !== regionSlug) notFound();

            const placeLinks = await getPlaceLinks(itemSlug, place.title as string, (place.district as string) || null, regionSlug);
            const jsonLd = getPlaceSchema({ ...place, slug: itemSlug }, { ...region, slug: regionSlug }, siteUrl);
            return (
                <main className="min-h-screen">
                    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                    <div className="relative h-[50vh] md:h-[60vh] bg-muted/30 border-b border-border/50 overflow-hidden pt-40 md:pt-32">
                        <Image src={resolveImage(place.image)} alt={place.title} fill sizes="100vw" priority className="object-cover opacity-70 scale-110 blur-[2px] md:blur-none" />
                        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background via-background/60 to-transparent" />
                        <SectionContainer className="relative h-full flex flex-col justify-end pb-16">
                            <div className="mb-10">
                                <Breadcrumbs items={[...breadcrumbItems, { label: place.title, href: `/${regionSlug}/places/${itemSlug}` }]} />
                            </div>
                            <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-brandSerif flex items-center gap-4 tracking-tighter leading-[0.9] max-w-3xl text-balance">
                                {place.title}
                            </h1>
                        </SectionContainer>
                    </div>

                    <SectionContainer className="py-16 md:py-24 max-w-3xl">
                        <div className="space-y-16">
                            <div className="prose prose-xl md:prose-2xl dark:prose-invert font-brandSerif">
                                <p className="leading-relaxed opacity-90">{place.description}</p>
                                {place.coordinates && (
                                    <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mt-12 border border-primary/20">
                                        <MapPin className="w-4 h-4" />
                                        Point: {place.coordinates}
                                    </div>
                                )}
                            </div>

                            {(placeLinks.district || placeLinks.chapters.length > 0 || placeLinks.nearbyPlaces.length > 0) && (
                                <div className="pt-12 border-t border-border/50">
                                    <h2 className="text-2xl md:text-3xl font-brandSerif mb-8">
                                        {place.title} in the library
                                    </h2>
                                    {placeLinks.chapters.length > 0 && (
                                        <div className="mb-10">
                                            <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">Chapters</h3>
                                            <ul className="grid sm:grid-cols-2 gap-3">
                                                {placeLinks.chapters.map((c) => (
                                                    <li key={c.slug}>
                                                        <Link href={`/chapters/${c.slug}`} className="block rounded-xl border border-border/40 p-4 hover:border-primary/40 transition-colors">
                                                            <span className="font-brandSerif text-lg">{c.title}</span>
                                                            {c.excerpt && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.excerpt}</p>}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {placeLinks.district && (
                                        <div className="mb-10">
                                            <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">District</h3>
                                            <Link href={`/${regionSlug}/travel-guide/${placeLinks.district.slug}`} className="inline-block rounded-full border border-border/40 px-4 py-2 text-sm hover:border-primary/40 hover:text-primary transition-colors">
                                                {placeLinks.district.title} travel guide
                                            </Link>
                                        </div>
                                    )}
                                    {placeLinks.nearbyPlaces.length > 0 && (
                                        <div>
                                            <h3 className="text-[11px] uppercase tracking-widest font-bold mb-4 text-muted-foreground">Also in {placeLinks.district?.title}</h3>
                                            <ul className="flex flex-wrap gap-3">
                                                {placeLinks.nearbyPlaces.map((p) => (
                                                    <li key={p.slug}>
                                                        <Link href={`/${regionSlug}/places/${p.slug}`} className="inline-block rounded-full border border-border/40 px-4 py-2 text-sm hover:border-primary/40 hover:text-primary transition-colors">
                                                            {p.title}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </SectionContainer>
                </main>
            );
        }

        if (type === "stories") {
            const story = await reader.collections.stories.read(itemSlug);
            if (!story || (story as any).parentRegion !== regionSlug) notFound();

            const jsonLd = getBlogPostingSchema({ ...story, slug: itemSlug }, { ...region, slug: regionSlug }, siteUrl);
            return (
                <main className="min-h-screen">
                    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                    <SectionContainer className="py-20 md:py-32 max-w-4xl">
                        <Breadcrumbs items={[...breadcrumbItems, { label: story.title, href: `/${regionSlug}/stories/${itemSlug}` }]} />
                        <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] font-brandSerif mb-10 tracking-tight leading-[1.1]">{story.title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-[10px] md:text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground mb-16 px-4 py-2 border border-border rounded-full w-fit">
                            <span className="text-primary italic">Pahari Yatri Original</span>
                            <span className="opacity-30">|</span>
                            <span>Lived Reality</span>
                        </div>
                        <div className="prose prose-xl md:prose-2xl dark:prose-invert font-brandSerif mb-16 opacity-80 border-l-2 border-primary/30 pl-8">
                            <p className="italic leading-relaxed">&quot;{story.excerpt}&quot;</p>
                        </div>
                    </SectionContainer>
                </main>
            );
        }
    }

    notFound();
}

export async function generateStaticParams() {
    const regions = await reader.collections.regions.list();
    const destinations = await reader.collections.destinations.all();
    const places = await reader.collections.places.all();

    const paths: { slug: string[] }[] = [];

    regions.forEach(r => {
        paths.push({ slug: [r] });
        paths.push({ slug: [r, "travel-guide"] });
        paths.push({ slug: [r, "places"] });
    });

    destinations.forEach(d => {
        paths.push({ slug: [d.entry.parentRegion, "travel-guide", d.slug] });
    });

    places.forEach(p => {
        paths.push({ slug: [p.entry.parentRegion, "places", p.slug] });
    });

    // Stories are deliberately not prerendered here. /{region}/stories/{slug}
    // now 301s to the canonical /stories/{slug} (see next.config.mjs), so
    // building these would only produce pages nothing can reach.

    return paths;
}
