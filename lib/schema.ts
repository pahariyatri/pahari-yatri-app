import { resolveImage } from "@/lib/images";

/** Schema.org image values must be absolute URLs, and must actually resolve.
 *  On-page <img> elements already pass through resolveImage(), so a missing
 *  source file degrades to a real fallback — but JSON-LD bypassed that entirely.
 *  The result was 23 structured-data image URLs returning 404 (every district,
 *  every place, the region hero, one chapter). This routes schema images through
 *  the same existence check and then makes them absolute. */
function schemaImage(img: string | null | undefined, siteUrl: string): string {
    return `${siteUrl}${resolveImage(img)}`;
}

// `sameAs` must be the exact Wikidata entity: a wrong ID tells search engines
// the page is about something else. Add one only after opening it and checking.
const LOCATION_MAPPING: Record<string, { sameAs?: string; geo: { latitude: number; longitude: number } }> = {
    "Himachal Pradesh": {
        sameAs: "https://www.wikidata.org/wiki/Q1177",
        geo: { latitude: 31.1048, longitude: 77.1734 }
    },
    /* Bilaspur District */
    "Bilaspur": { geo: { latitude: 31.3267, longitude: 76.7567 } },
    "Naina Devi": { geo: { latitude: 31.3031, longitude: 76.5414 } },
    /* Chamba District */
    "Chamba": { geo: { latitude: 32.5534, longitude: 76.1258 } },
    "Dalhousie": { geo: { latitude: 32.5387, longitude: 75.9793 } },
    "Khajjiar": { geo: { latitude: 32.5416, longitude: 76.0594 } },
    /* Kangra District */
    "Dharamshala": { geo: { latitude: 32.2190, longitude: 76.3234 } },
    "McLeod Ganj": { geo: { latitude: 32.2426, longitude: 76.3213 } },
    "Kangra": { geo: { latitude: 32.0998, longitude: 76.2691 } },
    "Bir Billing": { geo: { latitude: 32.0435, longitude: 76.7233 } },
    /* Mandi District */
    "Mandi": { geo: { latitude: 31.7082, longitude: 76.9320 } },
    "Rewalsar": { geo: { latitude: 31.6334, longitude: 76.8333 } },
    /* Shimla District */
    "Shimla": { geo: { latitude: 31.1048, longitude: 77.1734 } },
    "Kufri": { geo: { latitude: 31.0980, longitude: 77.2660 } },
    /* Solan District */
    "Solan": { geo: { latitude: 30.9080, longitude: 77.0980 } },
    "Kasauli": { geo: { latitude: 30.9013, longitude: 76.9649 } },
    /* Una District */
    "Una": { geo: { latitude: 31.4685, longitude: 76.2708 } },
    /* Sirmour District */
    "Nahan": { geo: { latitude: 30.5599, longitude: 77.2952 } },
    "Paonta Sahib": { geo: { latitude: 30.4398, longitude: 77.6201 } },
    /* Kinnaur & Spiti */
    "Keylong": { geo: { latitude: 32.5719, longitude: 77.0315 } },
    "Kaza": { geo: { latitude: 32.2195, longitude: 78.0706 } },
    /* Spiritual & Trekking Hubs */
    "Chintpurni": { geo: { latitude: 31.8105, longitude: 76.1518 } },
    "Manikaran": { geo: { latitude: 32.0286, longitude: 77.3486 } },
    "Triund": { geo: { latitude: 32.2472, longitude: 76.3533 } },
    "Narkanda": { geo: { latitude: 31.2599, longitude: 77.4599 } },
    "Barog": { geo: { latitude: 30.8931, longitude: 77.0811 } },
};

export function getBlogPostingSchema(story: any, chapter: any, siteUrl: string) {
    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${siteUrl}/stories/${story.slug}#article`,
        "headline": story.title,
        "description": story.excerpt,
        "image": [schemaImage(story.image, siteUrl)],
        // Only a real date. Stories have no date field yet, so this is usually
        // omitted; `new Date()` here stamped every story with the request time.
        ...((story.date || story.publishedAt)
            ? { "datePublished": new Date(story.date || story.publishedAt).toISOString() }
            : {}),
        "author": {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`
        },
        "publisher": {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`
        },
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${siteUrl}/stories/${story.slug}`
        },
        "about": chapter ? {
            "@type": "Place",
            "name": chapter.location,
            "@id": `${siteUrl}/chapters/${chapter.slug}#trip`
        } : undefined
    };
}

export function getDestinationSchema(
    destination: any,
    region: any,
    siteUrl: string,
    /** Set when this is a town inside a district that has its own guide. */
    parentDistrict: { slug: string; title: string } | null = null,
) {
    // No fallback to the region: that told search engines a district *is* the state.
    const locInfo = LOCATION_MAPPING[destination.title];
    const regionPlace = {
        "@type": "Place",
        "name": region.title,
        "@id": `${siteUrl}/${region.slug}#region`
    };
    return {
        "@context": "https://schema.org",
        "@type": "TouristDestination",
        "@id": `${siteUrl}/${region.slug}/travel-guide/${destination.slug}#guide`,
        "name": destination.title,
        "description": destination.description,
        "containedInPlace": parentDistrict
            ? {
                "@type": "Place",
                "name": parentDistrict.title,
                "@id": `${siteUrl}/${region.slug}/travel-guide/${parentDistrict.slug}#guide`,
                "containedInPlace": regionPlace
            }
            : regionPlace,
        "image": schemaImage(destination.image, siteUrl),
        "url": `${siteUrl}/${region.slug}/travel-guide/${destination.slug}`,
        "sameAs": locInfo?.sameAs,
        "brand": {
            "@id": `${siteUrl}/#organization`
        }
    };
}

export function getPlaceSchema(place: any, region: any, siteUrl: string) {
    const locInfo = LOCATION_MAPPING[place.title] || LOCATION_MAPPING[place.location];
    return {
        "@context": "https://schema.org",
        "@type": "Place",
        "@id": `${siteUrl}/${region.slug}/places/${place.slug}#place`,
        "name": place.title,
        "description": place.description,
        "containedInPlace": {
            "@type": "Place",
            "name": region.title,
            "@id": `${siteUrl}/${region.slug}#region`
        },
        "geo": (locInfo?.geo || place.coordinates) ? {
            "@type": "GeoCoordinates",
            "latitude": locInfo?.geo.latitude || parseFloat(place.coordinates?.split(',')[0]),
            "longitude": locInfo?.geo.longitude || parseFloat(place.coordinates?.split(',')[1])
        } : undefined,
        "image": schemaImage(place.image, siteUrl),
        "url": `${siteUrl}/${region.slug}/places/${place.slug}`,
        "sameAs": locInfo?.sameAs,
        "brand": {
            "@id": `${siteUrl}/#organization`
        }
    };
}

export function getRegionSchema(region: any, siteUrl: string) {
    const locInfo = LOCATION_MAPPING[region.title];
    return {
        "@context": "https://schema.org",
        "@type": "Place",
        "@id": `${siteUrl}/${region.slug}#region`,
        "name": region.title,
        "description": region.description,
        "image": schemaImage(region.heroImage, siteUrl),
        "url": `${siteUrl}/${region.slug}`,
        "sameAs": locInfo?.sameAs,
        "brand": {
            "@id": `${siteUrl}/#organization`
        }
    };
}

// A fixed fallback rather than `new Date()` — the latter reports request/build
// time on every render, which is exactly the "report a plausible-looking but
// meaningless date" mistake app/sitemap.ts already avoids for lastModified.
const SCHEMA_FALLBACK_DATE = "2026-01-01T00:00:00.000Z";

export function getVideoObjectSchema(banner: any, siteUrl: string, uploadDate?: string) {
    return {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "name": banner.title,
        "description": banner.description,
        "thumbnailUrl": [
            schemaImage("/static/images/pahari-yatri-banner.png", siteUrl)
        ],
        "uploadDate": uploadDate || SCHEMA_FALLBACK_DATE,
        // No `embedUrl` — this is a self-hosted background mp4, not an
        // embeddable player page, and the `/social-share` route it used to
        // point at doesn't exist (a real 404 inside JSON-LD). `contentUrl`
        // alone correctly and truthfully describes this video.
        "contentUrl": `${siteUrl}${banner.media}`,
        "publisher": {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`
        }
    };
}
