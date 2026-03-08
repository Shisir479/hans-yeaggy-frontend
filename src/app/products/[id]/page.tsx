import React from "react";
import { Metadata } from 'next';
import { notFound } from "next/navigation";
import ProductClient from "./ProductClient";

async function getProductData(id: string) {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/printful/store-products/products/${id}`, {
            next: { revalidate: 3600 }, // Cache for 1 hour
        });

        if (!response.ok) {
            console.error(`Failed to fetch product ${id}: ${response.statusText}`);
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error(`Error fetching product ${id}:`, error);
        return null;
    }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const data = await getProductData(id);
    const productResult = data?.data?.result || data?.result;
    const syncProduct = productResult?.sync_product;

    if (!syncProduct) {
        return {
            title: 'Product Not Found',
        };
    }

    return {
        title: `${syncProduct.name} | Hans Yaeggy Arts Store`,
        description: `Buy ${syncProduct.name} at Hans Yaeggy Arts Store. High-quality prints and products.`,
        openGraph: {
            title: syncProduct.name,
            description: `Check out ${syncProduct.name} on Hans Yaeggy Arts Store.`,
            images: [syncProduct.thumbnail_url],
        },
        twitter: {
            card: 'summary_large_image',
            title: syncProduct.name,
            description: `Check out ${syncProduct.name} on Hans Yaeggy Arts Store.`,
            images: [syncProduct.thumbnail_url],
        },
    };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const data = await getProductData(id);

    if (!data || !(data?.data?.result || data?.result)) {
        notFound();
    }

    return <ProductClient initialData={data} id={id} />;
}
