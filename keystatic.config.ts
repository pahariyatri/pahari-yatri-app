import { config, fields, collection, singleton } from "@keystatic/core";

export const showAdminUI = process.env.NODE_ENV === "development";

export default config({
  storage: { kind: "local" },
  ui: {
    brand: { name: "Yatri CMS" },
    navigation: {
      "Region Hubs": ["regions", "destinations", "places", "stories"],
      "Journeys (Legacy)": ["books", "chapters"],
      "Landing Page": ["banners"],
      "Site Meta data": ["settings", "seo"],
    },
  },
  collections: {
    regions: collection({
      label: "Regions",
      slugField: "title",
      path: "data/regions/*",
      schema: {
        title: fields.slug({
          name: { label: "Region Name", validation: { isRequired: true } },
        }),
        description: fields.text({ label: "Description", multiline: true }),
        heroImage: fields.image({
          label: "Hero Image",
          directory: "public/static/images/regions",
          publicPath: "/static/images/regions/",
        }),
      },
    }),

    destinations: collection({
      label: "Destinations (Travel Guides)",
      slugField: "title",
      path: "data/destinations/*",
      format: { contentField: "content" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Destination Name", validation: { isRequired: true } },
        }),
        parentRegion: fields.relationship({
          label: "Parent Region",
          collection: "regions",
          validation: { isRequired: true },
        }),
        parentDistrict: fields.relationship({
          label: "Parent District",
          collection: "destinations",
          description:
            "Only for a town that has its own guide (e.g. Manali sits in Kullu district). Leave blank for districts.",
        }),
        description: fields.text({ label: "Short Description", multiline: true }),
        content: fields.mdx({
          label: "Guide Content",
          extension: "mdx",
        }),
        image: fields.image({
          label: "Featured Image",
          directory: "public/static/images/destinations",
          publicPath: "/static/images/destinations/",
        }),
      },
    }),

    places: collection({
      label: "Places (Sightseeing)",
      slugField: "title",
      path: "data/places/*",
      schema: {
        title: fields.slug({
          name: { label: "Place Name", validation: { isRequired: true } },
        }),
        parentRegion: fields.relationship({
          label: "Parent Region",
          collection: "regions",
          validation: { isRequired: true },
        }),
        district: fields.relationship({
          label: "District",
          collection: "destinations",
          description: "Which district hub this place belongs to — powers that hub's place link block.",
        }),
        description: fields.text({ label: "Description", multiline: true }),
        image: fields.image({
          label: "Featured Image",
          directory: "public/static/images/places",
          publicPath: "/static/images/places/",
        }),
        coordinates: fields.text({ label: "Coordinates (Lat, Long)" }),
      },
    }),

    books: collection({
      label: "Books (Editions)",
      slugField: "title",
      path: "data/books/*",
      schema: {
        title: fields.slug({
          name: { label: "Edition Title", validation: { isRequired: true } },
        }),
        year: fields.integer({ label: "Edition Year" }),
        invitation: fields.text({
          label: "Sacred Invitation",
          multiline: true,
          description:
            "1–2 poetic lines that introduce the energy of this season.",
        }),
        // ── Book architecture (added 2026-08) ──────────────────────────────
        // A Book is a region, theme or circuit. It holds Chapters; each
        // Chapter holds many Stories from different people.
        thesis: fields.text({
          label: "Thesis",
          multiline: true,
          description:
            'The one-line argument this book makes, e.g. "These lakes are not picnic spots." Shown on the mobile book circuit. Optional for now — `invitation` still works.',
        }),
        region: fields.relationship({
          label: "Region",
          collection: "regions",
          description: "Which region this book covers.",
        }),
        description: fields.text({
          label: "Description",
          multiline: true,
          description:
            "Longer explanation of what this book contains. Distinct from the short Edition Summary.",
        }),
        priority: fields.select({
          label: "Editorial Priority",
          options: [
            { label: "P0 — ship first", value: "p0" },
            { label: "P1", value: "p1" },
            { label: "P2", value: "p2" },
            { label: "P3 — later", value: "p3" },
          ],
          defaultValue: "p2",
        }),
        bookType: fields.select({
          label: "Book Type",
          description:
            "Primary books are the main navigation. Seasonal books are kept as secondary filters.",
          options: [
            { label: "Primary (region / theme / circuit)", value: "primary" },
            { label: "Seasonal (secondary filter)", value: "seasonal" },
          ],
          defaultValue: "seasonal",
        }),
        published: fields.checkbox({
          label: "Published",
          description:
            "Only published books are linked from navigation, listed in the Library, and included in the sitemap. Unpublished books still render at /books/[slug] (so a chapter's parent-book link never breaks) but stay noindex and unlisted.",
          defaultValue: false,
        }),
        seoTitle: fields.text({
          label: "SEO Title",
          description:
            "Title tag. Keep this literal and searchable even when the on-page heading is literary.",
        }),
        metaDescription: fields.text({
          label: "Meta Description",
          multiline: true,
        }),
        cta: fields.select({
          label: "Primary CTA",
          options: [
            { label: "WhatsApp Channel", value: "whatsapp" },
            { label: "Yatri Circle", value: "yatri-circle" },
          ],
          defaultValue: "whatsapp",
        }),
        excerpt: fields.text({
          label: "Edition Summary",
          multiline: true,
          validation: { length: { min: 50, max: 300 } },
        }),
        coverImage: fields.image({
          label: "Cover Image",
          directory: "public/static/images/books",
          publicPath: "/static/images/books/",
          validation: { isRequired: true },
        }),
        coverImageAlt: fields.text({
          label: "Cover Image Alt Text",
          description: "What the photo actually shows, e.g. 'The Parvati Valley seen from Ratocha village'.",
        }),
        coverImageCredit: fields.text({
          label: "Cover Image Credit",
          description: "Photographer / licence / source, e.g. 'Jane Doe / CC BY-SA 4.0 via Wikimedia Commons'. Required for any licensed photo.",
        }),
        coverImageCreditUrl: fields.url({
          label: "Cover Image Source URL",
        }),
        editorialParts: fields.array(
          fields.object({
            title: fields.text({ label: "Part title", validation: { isRequired: true } }),
            chapters: fields.array(
              fields.relationship({
                label: "Chapter",
                collection: "chapters",
              }),
              {
                label: "Chapters in this part",
                itemLabel: (props) =>
                  typeof props.value === "string" ? props.value : "Select a chapter",
              }
            ),
          }),
          {
            label: "Primary reading parts",
            description:
              "Ordered chapter groups for the main reading journey. This does not define a continuous physical route.",
            itemLabel: (props) => props.fields.title.value || "Part",
          }
        ),
        furtherJourneys: fields.array(
          fields.relationship({
            label: "Further Journey",
            collection: "chapters",
          }),
          {
            label: "Further Journeys",
            description:
              "Related reading outside the book's primary chapter sequence.",
            itemLabel: (props) =>
              typeof props.value === "string" ? props.value : "Select a chapter",
          }
        ),
        relatedChapters: fields.array(
          fields.relationship({
            label: "All chapters with routes in this edition",
            collection: "chapters",
          }),
          {
            label: "Route membership",
            description:
              "Keep every existing chapter slug here so book chapter URLs remain valid. Reading order is controlled by Primary reading parts and Further Journeys.",
            itemLabel: (props) => {
              const v = props.value;
              if (v && typeof v === "object") return (v as any).title ?? "Select or create a Chapter";
              if (typeof v === "string") return v;
              return "Select or create a Chapter";
            },
          }
        ),
      },
    }),

    chapters: collection({
      label: "Chapters (Journeys)",
      slugField: "title",
      path: "data/chapters/*",
      schema: {
        title: fields.slug({
          name: { label: "Chapter Title", validation: { isRequired: true } },
        }),
        invitation: fields.text({
          label: "Chapter Invitation",
          multiline: true,
          description:
            "Emotional hook. Example: ‘A walk into silence, where the mountain teaches you who you are.’",
        }),
        // ── Chapter architecture & SEO (added 2026-08) ─────────────────────
        // A Chapter is ONE searchable place, route, temple, lake, village or
        // cultural topic. If a piece has no real searchable place, it is a
        // Story, not a Chapter. Never invent a place name to make it rank.
        parentBook: fields.relationship({
          label: "Parent Book",
          collection: "books",
          description: "Which book this chapter belongs to.",
        }),
        place: fields.text({
          label: "Place",
          description:
            "The real, nameable place this chapter is about. Leave blank if there isn't one — that usually means this should be a Story.",
        }),
        region: fields.relationship({
          label: "Region",
          collection: "regions",
        }),
        district: fields.relationship({
          label: "District",
          collection: "destinations",
          description:
            "Which district hub (Destinations collection) this chapter belongs to — powers that hub's chapter link block. Leave blank if the chapter genuinely spans multiple districts/states with no single home.",
        }),
        trackType: fields.select({
          label: "Type",
          options: [
            { label: "Lake", value: "lake" },
            { label: "Temple", value: "temple" },
            { label: "Village", value: "village" },
            { label: "Trail", value: "trail" },
            { label: "Pass", value: "pass" },
            { label: "Town", value: "town" },
            { label: "Cultural topic", value: "cultural" },
          ],
          defaultValue: "trail",
        }),
        targetKeyword: fields.text({
          label: "Target Keyword",
          description:
            "The one query this chapter should rank for, e.g. 'kamrunag lake'. Literal, not literary.",
        }),
        secondaryKeywords: fields.array(fields.text({ label: "Keyword" }), {
          label: "Secondary Keywords",
          itemLabel: (props) => props.value || "Keyword",
        }),
        seoTitle: fields.text({
          label: "SEO Title",
          description:
            "Title tag. The H1 can stay literary; this one must be searchable.",
        }),
        metaDescription: fields.text({
          label: "Meta Description",
          multiline: true,
        }),
        localTruth: fields.text({
          label: "Local Truth",
          multiline: true,
          description:
            "The thing a tourist would not know. The core of the brand — not scenery, not history anyone can look up.",
        }),
        verificationStatus: fields.select({
          label: "Verification Status",
          description:
            "Cultural claims (devta, temple, mythology, ritual) must not be stated as fact until a named local source confirms them.",
          options: [
            { label: "Unverified", value: "unverified" },
            { label: "Needs local source", value: "needs-local-source" },
            { label: "Local source confirmed", value: "local-source" },
            { label: "Published & verified", value: "published" },
          ],
          defaultValue: "unverified",
        }),
        sourcesToVerify: fields.array(fields.text({ label: "Source" }), {
          label: "Sources To Verify",
          description:
            "Who still needs to confirm this — a named elder, temple committee, or district source. Travel blogs are not sources.",
          itemLabel: (props) => props.value || "Source",
        }),
        // ── Public sources (added 2026-09) ─────────────────────────────────
        // Distinct from `sourcesToVerify` above, which is an internal to-do
        // list of who still needs to confirm a claim. This is the reader- and
        // AI-crawler-facing "what this chapter draws on" list — only add a
        // source here once the claim it supports is actually cleared, not as
        // a promise to verify later.
        sources: fields.array(
          fields.object({
            label: fields.text({ label: "Source name" }),
            url: fields.url({ label: "URL" }),
          }),
          {
            label: "Sources",
            description:
              "Public, citable references this chapter draws on. Do not add a source you have not actually read.",
            itemLabel: (props) => props.fields.label.value || "Source",
          }
        ),
        // ── Author (added 2026-09) ──────────────────────────────────────────
        // Mirrors the Stories collection's authorName/authorType (2026-08).
        // Real name only with permission — otherwise leave as Pahari Yatri
        // Editorial. Do not invent a contributor to fill this in.
        authorName: fields.text({
          label: "Author Name",
          description:
            "Who wrote or verified this chapter. Real name only with their permission — otherwise use 'Pahari Yatri Editorial'.",
        }),
        authorType: fields.select({
          label: "Author Type",
          options: [
            { label: "Local", value: "local" },
            { label: "Yatri (traveller)", value: "yatri" },
            { label: "Creator", value: "creator" },
            { label: "Elder", value: "elder" },
            { label: "Pahari Yatri Editorial", value: "editorial" },
          ],
          defaultValue: "editorial",
        }),
        // ── Coordinates (added 2026-09) ─────────────────────────────────────
        // Feeds a real GeoCoordinates into this chapter's JSON-LD Place,
        // instead of a name-only location. Leave blank rather than guess —
        // an approximate/uncited coordinate is worse than none.
        coordinates: fields.text({
          label: "Coordinates (lat, lng)",
          description:
            "Only fill this from a verified source (official map, GPS reading, government page). Leave blank if unverified.",
        }),
        migrationStatus: fields.select({
          label: "Migration Status",
          description:
            "Set to 'needs founder review' when it is unclear whether this piece is a real place (Chapter) or an atmosphere piece (Story).",
          options: [
            { label: "Settled", value: "settled" },
            { label: "Needs founder review", value: "needs-founder-review" },
            { label: "Should become a Story", value: "should-be-story" },
          ],
          defaultValue: "settled",
        }),
        reelHook: fields.text({
          label: "Reel Hook",
          multiline: true,
          description:
            "The 0–3s hook for this chapter's Reel. Hinglish welcome. No 'hidden gem' / 'must visit'.",
        }),
        cta: fields.select({
          label: "Primary CTA",
          description: "One CTA per chapter. Two is the same as none.",
          options: [
            { label: "WhatsApp Channel", value: "whatsapp" },
            { label: "Yatri Circle", value: "yatri-circle" },
          ],
          defaultValue: "whatsapp",
        }),
        relatedChapters: fields.array(
          fields.relationship({
            label: "Related Chapter",
            collection: "chapters",
          }),
          {
            label: "Related Chapters",
            description:
              "2–4 sideways links to genuinely related places. Builds the cluster.",
            itemLabel: (props) => {
              const v = props.value;
              if (v && typeof v === "object") return (v as any).title ?? "Select a Chapter";
              if (typeof v === "string") return v;
              return "Select a Chapter";
            },
          }
        ),
        excerpt: fields.text({
          label: "Chapter Summary",
          multiline: true,
          validation: { length: { min: 50, max: 250 } },
        }),
        location: fields.text({ label: "Region / Trailhead" }),

        // ── The Journey (first-person narrative) ──────────────────────────
        narrative: fields.text({
          label: "The Journey — first-person narrative",
          multiline: true,
          description:
            "The lived story of this chapter, written as a Yatri walking it. Separate paragraphs with a blank line.",
        }),
        closingQuote: fields.text({
          label: "Closing Quote",
          description: "One memorable line to end the chapter.",
        }),

        // ── Practical Trek Guide (for SEO + first-time visitors) ──────────
        editorialNotes: fields.array(
          fields.object({
            title: fields.text({ label: "Note title" }),
            body: fields.text({ label: "Note", multiline: true }),
          }),
          {
            label: "Additional editorial notes",
            description: "Add context or current access information without rewriting approved narrative.",
            itemLabel: (props) => props.fields.title.value || "Note",
          }
        ),
        overview: fields.text({
          label: "Trek Overview (SEO intro)",
          multiline: true,
          description:
            "2–4 plain-language paragraphs for search engines and first-time visitors. Mention the trek name, region, distance, and what makes it special.",
        }),
        // LEGACY (2026-08): package-tour field. Kept for backward compatibility.
        duration: fields.text({
          label: "Duration (legacy)",
          description: "LEGACY — not used in new Pahari Yatri content. Package-tour field kept for backward compatibility only. Do not fill for new chapters." ,
        }),
        distance: fields.text({
          label: "Trek Distance",
          description: "e.g. ‘~12 km round trip’",
        }),
        maxAltitude: fields.text({
          label: "Maximum Altitude",
          description: "e.g. ‘2,730 m / 8,960 ft’",
        }),
        // LEGACY (2026-08)
        difficulty: fields.text({
          label: "Difficulty (legacy)",
          description: "LEGACY — not used in new Pahari Yatri content. Package-tour field kept for backward compatibility only. Do not fill for new chapters.",
        }),
        bestTime: fields.text({
          label: "Best Time to Visit",
          description: "e.g. ‘March–June, September–November’",
        }),
        gettingThere: fields.text({
          label: "How to Reach",
          multiline: true,
          description:
            "Nearest airport, railhead, road route, and trailhead access.",
        }),
        // LEGACY (2026-08): itinerary-first structure is off-brand.
        itinerary: fields.array(
          fields.object({
            day: fields.text({
              label: "Day / Label",
              description: "e.g. ‘Day 1’",
            }),
            title: fields.text({ label: "Title" }),
            detail: fields.text({ label: "Details", multiline: true }),
          }),
          {
            label: "Day-by-Day Itinerary",
            itemLabel: (props) =>
              props.fields.title.value ||
              props.fields.day.value ||
              "Day",
          }
        ),
        // LEGACY (2026-08)
        included: fields.array(fields.text({ label: "Item" }), {
          label: "What's Included (legacy)",
          description: "LEGACY — not used in new Pahari Yatri content. Package-tour field kept for backward compatibility only. Do not fill for new chapters.",
          itemLabel: (props) => props.value ?? "Item",
        }),
        // LEGACY (2026-08)
        excluded: fields.array(fields.text({ label: "Item" }), {
          label: "What's Not Included (legacy)",
          description: "LEGACY — not used in new Pahari Yatri content. Package-tour field kept for backward compatibility only. Do not fill for new chapters.",
          itemLabel: (props) => props.value ?? "Item",
        }),
        // LEGACY (2026-08)
        packing: fields.array(fields.text({ label: "Item" }), {
          label: "Packing Essentials (legacy)",
          description: "LEGACY — not used in new Pahari Yatri content. Package-tour field kept for backward compatibility only. Do not fill for new chapters.",
          itemLabel: (props) => props.value ?? "Item",
        }),
        faqs: fields.array(
          fields.object({
            question: fields.text({ label: "Question" }),
            answer: fields.text({ label: "Answer", multiline: true }),
          }),
          {
            label: "Frequently Asked Questions",
            itemLabel: (props) => props.fields.question.value || "FAQ",
          }
        ),

        image: fields.image({
          label: "Featured Image",
          directory: "public/static/images/chapters",
          publicPath: "/static/images/chapters/",
          validation: { isRequired: true },
        }),
        imageAlt: fields.text({
          label: "Featured Image Alt Text",
          description: "What the photo actually shows. Never name a place the photo does not show.",
        }),
        imageCredit: fields.text({
          label: "Featured Image Credit",
          description: "Photographer / licence / source, e.g. 'Jane Doe / CC BY-SA 4.0 via Wikimedia Commons'. Required for any licensed photo.",
        }),
        imageCreditUrl: fields.url({
          label: "Featured Image Source URL",
        }),
        relatedStories: fields.array(
          fields.relationship({
            label: "Stories in this Chapter",
            collection: "stories",
          }),
          {
            label: "Stories",
            itemLabel: (props) =>
              typeof props.value === "string" ? props.value : "Story",
          }
        ),
        giftsFromMountains: fields.array(fields.text({ label: "Gift" }), {
          label: "What the Mountains Give",
          itemLabel: (props) => props.value ?? "Gift",
        }),
        offering: fields.text({
          label: "Offering (instead of Price)",
          description: "e.g. ‘Your energy exchange: ₹20,000’",
        }),
        themes: fields.array(fields.text({ label: "Theme" }), {
          label: "Journey Themes",
          itemLabel: (props) => props.value,
        }),
      },
    }),

    stories: collection({
      label: "Stories (Experiences)",
      slugField: "title",
      path: "data/stories/*",
      format: { contentField: "content" },
      entryLayout: "content",
      schema: {
        title: fields.slug({
          name: { label: "Story Title", validation: { isRequired: true } },
        }),
        parentRegion: fields.relationship({
          label: "Parent Region (New)",
          collection: "regions",
        }),
        excerpt: fields.text({
          label: "Short Introduction",
          multiline: true,
          validation: { length: { min: 80, max: 180 } },
        }),
        voice: fields.text({
          label: "Told by (voice)",
          description:
            "The narrator of this story, e.g. 'a product manager from Gurgaon, 34, first time past Chandigarh'. No real names needed — the archive speaks in voices.",
        }),
        // ── Story authorship (added 2026-08) ───────────────────────────────
        // One Chapter holds MANY Stories from DIFFERENT people. Three stories
        // on one chapter only work if they carry three different names —
        // otherwise it reads as one writer repeating themselves.
        // All optional for now; existing stories may stay blank.
        authorName: fields.text({
          label: "Author Name",
          description:
            "Who is speaking. Real name only with their permission — otherwise use 'Pahari Yatri Editorial'. Distinct from 'voice', which is a descriptor, not a person.",
        }),
        authorType: fields.select({
          label: "Author Type",
          options: [
            { label: "Local", value: "local" },
            { label: "Yatri (traveller)", value: "yatri" },
            { label: "Creator", value: "creator" },
            { label: "Elder", value: "elder" },
            { label: "Pahari Yatri Editorial", value: "editorial" },
          ],
          defaultValue: "editorial",
        }),
        storyType: fields.select({
          label: "Story Type",
          options: [
            { label: "Experience", value: "experience" },
            { label: "Testimony", value: "testimony" },
            { label: "Tradition", value: "tradition" },
            { label: "Reflection", value: "reflection" },
          ],
          defaultValue: "reflection",
        }),
        place: fields.text({
          label: "Place",
          description: "Where this happened, if it names a real place.",
        }),
        verificationStatus: fields.select({
          label: "Verification Status",
          description:
            "Applies to any cultural or local-belief claim inside the story, not to the person's own experience.",
          options: [
            { label: "Unverified", value: "unverified" },
            { label: "Needs local source", value: "needs-local-source" },
            { label: "Local source confirmed", value: "local-source" },
            { label: "Published & verified", value: "published" },
          ],
          defaultValue: "unverified",
        }),
        migrationStatus: fields.select({
          label: "Migration Status",
          options: [
            { label: "Settled", value: "settled" },
            { label: "Needs founder review", value: "needs-founder-review" },
            { label: "Reclassified from Chapter", value: "was-chapter" },
          ],
          defaultValue: "settled",
        }),
        cta: fields.select({
          label: "Primary CTA",
          options: [
            { label: "WhatsApp Channel", value: "whatsapp" },
            { label: "Yatri Circle", value: "yatri-circle" },
          ],
          defaultValue: "whatsapp",
        }),
        relatedChapter: fields.relationship({
          label: "Belongs to Chapter",
          collection: "chapters",
        }),
        image: fields.image({
          label: "Story Image",
          directory: "public/static/images/stories",
          publicPath: "/static/images/stories/",
        }),
        imageCredit: fields.text({
          label: "Image Credit",
          description:
            "Required for any photo you didn't take, e.g. 'Photo: Name, CC BY-SA 4.0, via Wikimedia Commons'. Shown on the story page.",
        }),
        imageCreditUrl: fields.url({
          label: "Image Credit Link",
          description: "The photo's source page (for Wikimedia Commons, the File: page).",
        }),
        content: fields.mdx({
          label: "Story Content",
          extension: "mdx",
          description: "Write your story or reflection here in markdown/MDX.",
        }),
        quote: fields.text({
          label: "Featured Quote",
          multiline: true,
          description: "One reflective quote or dialogue from this story.",
        }),
      },
    }),

    films: collection({
      label: "Films & Reels",
      slugField: "title",
      path: "data/films/*",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
        }),
        platform: fields.select({
          label: "Platform",
          options: [
            { label: "Instagram", value: "instagram" },
            { label: "YouTube", value: "youtube" },
            { label: "Direct Video", value: "direct" },
          ],
          defaultValue: "instagram",
        }),
        url: fields.url({
          label: "Reel / Video URL (Instagram or YouTube)",
          description:
            "Paste the full link, e.g. https://www.instagram.com/reel/XXXX/ or https://youtu.be/XXXX",
        }),
        directUrl: fields.text({
          label: "Or Direct Video URL (optional)",
          description: "Paste a direct .mp4 video link.",
        }),
        directVideo: fields.file({
          label: "Or Direct Video File (optional)",
          description: "Upload a short .mp4 file to play natively on the page.",
          directory: "public/static/videos/films",
          publicPath: "/static/videos/films/",
        }),
        description: fields.text({
          label: "Caption",
          multiline: true,
          description: "One or two lines describing the film.",
        }),
        thumbnail: fields.image({
          label: "Thumbnail (optional)",
          description:
            "Poster shown before the film plays. YouTube films get one automatically; Instagram reels look best with one uploaded here.",
          directory: "public/static/images/films",
          publicPath: "/static/images/films/",
        }),
        region: fields.text({ label: "Region / Place (optional)" }),
        relatedChapter: fields.relationship({
          label: "Related Chapter (optional)",
          description:
            "Link the film to a chapter so viewers arriving from Instagram can read the full context here.",
          collection: "chapters",
        }),
        relatedStory: fields.relationship({
          label: "Related Story (optional)",
          collection: "stories",
        }),
        order: fields.integer({
          label: "Order",
          description: "Lower numbers appear first.",
          defaultValue: 0,
        }),
      },
    }),
  },
  singletons: {
    banners: singleton({
      label: "Hero Banner",
      path: "data/banners/",
      schema: {
        title: fields.text({
          label: "Title",
          validation: { isRequired: true },
        }),
        description: fields.text({ label: "Description", multiline: true }),
        buttonText: fields.text({ label: "Button Text" }),
        buttonLink: fields.text({ label: "Button Link" }),
        media: fields.file({
          label: "MP4 Video File",
          directory: "public/static/videos/banners",
          publicPath: "/static/videos/banners/",
          validation: { isRequired: true },
        }),
      },
    }),

    seo: singleton({
      label: "SEO",
      path: "data/seo/",
      schema: {
        title: fields.text({ label: "Title" }),
        author: fields.text({ label: "Author" }),
        description: fields.text({ label: "Description" }),
        keywords: fields.text({ label: "Keywords", multiline: true }),
        ogImage: fields.image({
          label: "Social Share Image",
          directory: "public/static/images",
          publicPath: "/static/images/",
        }),
      },
    }),

    settings: singleton({
      label: "Settings",
      path: "data/settings/",
      schema: {
        headerTitle: fields.text({ label: "Header Title" }),
        logo: fields.image({
          label: "Logo",
          directory: "public/static/images",
          publicPath: "/static/images/",
          validation: { isRequired: true },
        }),
        language: fields.text({ label: "Language" }),
        theme: fields.text({ label: "Theme" }),
        locale: fields.text({ label: "Locale" }),
        domain: fields.url({ label: "Domain" }),
      },
    }),
  },
});
