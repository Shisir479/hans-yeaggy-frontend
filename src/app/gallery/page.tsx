import React from "react";
import { Metadata } from 'next';
import GalleryClient from "./GalleryClient";

export const metadata: Metadata = {
    title: 'Art Collection | Gallery | Hans Yaeggy Arts Studio',
    description: 'Explore our curated collection of contemporary and abstract art. Discover unique masterpieces at Hans Yaeggy Arts Studio.',
    openGraph: {
        title: 'Art Collection | Gallery | Hans Yaeggy Arts Studio',
        description: 'Explore our curated collection of contemporary and abstract art.',
    }
};

async function getGalleryData(page: number) {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/finerworks/images/list`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                library: {
                    name: "inventory",
                    session_id: "123456789",
                    account_key: "dc9e5410-0107-441a-92eb-6a4fd1c34c79",
                    site_id: 2,
                },
                page_number: page,
                per_page: 10,
                list_products: true,
            }),
            next: { revalidate: 10 } // Always fetch fresh data
        });

        if (!response.ok) {
            console.error("Failed to fetch gallery data");
            return null;
        }

        const json = await response.json();
        return json.data;
    } catch (error) {
        console.error("Error fetching gallery data:", error);
        return null;
    }
}

export default async function GalleryPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const params = await searchParams;
    const page = typeof params.page === 'string' ? parseInt(params.page) : 1;
    const initialData = await getGalleryData(page);

    return <GalleryClient initialData={initialData} initialPage={page} />;
}
