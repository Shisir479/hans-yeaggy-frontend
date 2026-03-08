import React from "react";
import { Metadata } from 'next';
import ProductsClient from "./ProductsClient";

async function getProductsData() {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/printful/store-products/products`, {
            next: { revalidate: 3600 },
        });

        if (!response.ok) {
            console.error("Failed to fetch products");
            return [];
        }

        const json = await response.json();
        return json?.data?.result || json?.result || [];
    } catch (error) {
        console.error("Error fetching products:", error);
        return [];
    }
}

export const metadata: Metadata = {
    title: 'Exclusive Products | Hans Yaeggy Arts Studio',
    description: 'Discover our collection of premium quality apparel and accessories featuring custom artwork and designs at Hans Yaeggy Arts Store.',
    openGraph: {
        title: 'Exclusive Products | Hans Yaeggy Arts Studio',
        description: 'Discover our collection of premium quality apparel and accessories.',
    }
};

export default async function ProductsPage() {
    const products = await getProductsData();

    return <ProductsClient initialProducts={products} />;
}
