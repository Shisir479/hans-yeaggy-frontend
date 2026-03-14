import React from "react";
import { Metadata } from 'next';
import ProductsClient from "./ProductsClient";

async function getProductsData() {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/printful/store-products/products`, {
            cache: "no-store",
        });

        if (!response.ok) {
            console.error("Failed to fetch products");
            return [];
        }

        const json = await response.json();
        const products = json?.data?.result || json?.result || [];

        // Fetch prices for each product (batch fetch details)
        const productsWithPrices = await Promise.all(
            products.map(async (product: any) => {
                try {
                    const detailRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/printful/store-products/products/${product.id}`, {
                        next: { revalidate: 3600 }
                    });
                    if (detailRes.ok) {
                        const detailData = await detailRes.json();
                        const result = detailData?.data?.result || detailData?.result;
                        const variants = result?.sync_variants || [];
                        const prices = variants.map((v: any) => parseFloat(v.retail_price)).filter((p: number) => !isNaN(p));
                        
                        if (prices.length > 0) {
                            return { ...product, startingPrice: Math.min(...prices) };
                        }
                    }
                } catch (err) {
                    console.error(`Error fetching detail for product ${product.id}`, err);
                }
                return product;
            })
        );

        return productsWithPrices;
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
