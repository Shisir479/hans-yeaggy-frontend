import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { Metadata } from 'next';

async function getFinerworksImage(id: string) {
  const library = {
    name: "inventory",
    session_id: "1234567890",
    account_key: "dc9e5410-0107-441a-92eb-6a4fd1c34c79",
    site_id: 2,
  };

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/finerworks/images/list`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        library,
        page_number: 1,
        per_page: 100, // Increased to find the GUID across more items
        list_products: true,
      }),
      cache: "no-store", // Disable caching to show newly added Finerworks products immediately
    });

    if (!response.ok) return null;

    const json = await response.json();
    if (!json.success || !json.data.images) return null;

    const found = json.data.images.find((img: any) => img.guid === id);
    if (!found) return null;

    // Exact mapping as per user's client-side code to ensure data integrity
    return {
      guid: found.guid,
      title: found.title,
      description: found.description,
      public_preview_uri: found.public_preview_uri,
      public_thumbnail_uri: found.public_thumbnail_uri,
      products: found.products || [],
    };
  } catch (error) {
    console.error("Fetch error:", error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const image = await getFinerworksImage(id);
  if (!image) return { title: 'Product Not Found' };

  return {
    title: `${image.title} | Hans Yaeggy Arts Studio`,
    description: image.description || `View details and purchase ${image.title} at Hans Yaeggy Arts Studio.`,
    openGraph: {
      title: image.title,
      description: image.description,
      images: [image.public_preview_uri],
    },
    twitter: {
      card: 'summary_large_image',
      title: image.title,
      description: image.description,
      images: [image.public_preview_uri],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await getFinerworksImage(id);

  if (!image) {
    notFound();
  }

  return <ProductDetailClient initialImage={image} />;
}