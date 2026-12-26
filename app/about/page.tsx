import AboutClient from "./client-page";

// SEO Metadata Generation
export async function generateMetadata() {
  const title = 'About Pahari Yatri — Yatri, Not Tourist';
  const description = 'Pahari Yatri connects travellers and travel agents with local stays, cabs and guides in the mountains, coordinated on WhatsApp. Read our story, how we work with local people, and the Yatri Code.';
  const url = `https://pahariyatri.com/about`;
  const image = `https://pahariyatri.com/api/og?title=About+Pahari+Yatri&sub=Not+Tourism.+A+Movement.`;

  return {
    title,
    description,
    alternates: { canonical: '/about' },
    openGraph: {
      title,
      description,
      siteName: 'Pahari Yatri',
      url,
      images: [
        {
          url: image,
          alt: 'Pahari Yatri — Himalayan stories and responsible travel',
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default function About() {
  return <AboutClient />;
}
