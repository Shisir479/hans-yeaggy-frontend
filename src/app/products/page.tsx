"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import { useGetPrintfulStoreProductsQuery, useGetPrintfulStoreProductQuery } from "@/lib/redux/api/printfulApi";

const ProductPrice = ({ productId }: { productId: string | number }) => {
    const { data: storeProductData, isLoading } = useGetPrintfulStoreProductQuery(productId.toString());
    const syncVariants = storeProductData?.data?.result?.sync_variants || storeProductData?.result?.sync_variants || [];

    if (isLoading) return <span className="h-3 w-16 bg-neutral-200 dark:bg-neutral-800 animate-pulse inline-block"></span>;

    if (syncVariants.length > 0) {
        const validVariants = syncVariants.filter((v: any) => v.retail_price && !isNaN(parseFloat(v.retail_price)));
        if (validVariants.length > 0) {
            const minPrice = Math.min(...validVariants.map((v: any) => parseFloat(v.retail_price)));
            const currency = validVariants[0].currency;
            return <span className="text-xs font-light text-neutral-900 dark:text-neutral-100 tracking-[0.1em]">Starts at ${minPrice.toFixed(2)} {currency}</span>;
        }
    }

    return null;
};

export default function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState("");

    const { data: storeProductsData, isLoading, isError } = useGetPrintfulStoreProductsQuery({});

    const products = storeProductsData?.data?.result || storeProductsData?.result || [];

    const filteredProducts = products.filter((product: any) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section className="min-h-screen bg-white dark:bg-black py-10 transition-colors duration-300">
            <div className="container mx-auto px-4 max-w-7xl">
                {/* Header matching the gallery vibe */}
                <div className="text-center mb-5">
                    <div className="inline-block mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-[1px] bg-black dark:bg-white" />
                            <p className="text-neutral-800 dark:text-neutral-200 uppercase tracking-[0.4em] text-[10px] font-medium">
                                Store
                            </p>
                            <div className="w-12 h-[1px] bg-black dark:bg-white" />
                        </div>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-extralight text-black dark:text-white tracking-tighter mb-2">
                        Exclusive
                    </h2>
                    <h2 className="text-4xl md:text-5xl font-light text-black dark:text-white tracking-tighter italic">
                        Products
                    </h2>
                    <p className="text-neutral-600 dark:text-neutral-400 font-light mt-6 max-w-2xl mx-auto text-sm">
                        Discover our collection of premium quality apparel and accessories featuring custom artwork and designs.
                    </p>
                </div>

                {/* Minimalist Search Bar */}
                <div className="flex justify-center mb-16">
                    <div className="relative w-full max-w-md group">
                        <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 group-focus-within:text-black dark:group-focus-within:text-white transition-colors" />
                        <input
                            type="text"
                            placeholder="Find a product..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-4 py-2 bg-transparent border-b border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-black dark:focus:border-white transition-colors text-sm font-light text-black dark:text-white placeholder:text-neutral-400"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-6 w-6 animate-spin text-neutral-900 dark:text-neutral-100" />
                    </div>
                ) : isError ? (
                    <div className="text-center py-12">
                        <p className="text-red-500 font-light text-sm">Failed to load products. Please try again later.</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-neutral-500 dark:text-neutral-400 font-light">No products found matching your search.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-8">
                        {filteredProducts.map((product: any) => (
                            <Link key={product.id} href={`/products/${product.id}`} className="group block">
                                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-none shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden h-full flex flex-col">
                                    <div className="relative w-full aspect-square bg-zinc-100 border-b border-zinc-100 dark:border-zinc-800">
                                        {product.thumbnail_url ? (
                                            <Image
                                                src={product.thumbnail_url}
                                                alt={product.name}
                                                fill
                                                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-[11px] sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1 sm:mb-2 line-clamp-2 uppercase tracking-wide group-hover:text-black dark:group-hover:text-white transition-colors">
                                                {product.name}
                                            </h3>
                                        </div>
                                        <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                            <div className="flex flex-col gap-0.5 sm:gap-1.5">
                                                <span className="text-[10px] sm:text-xs text-zinc-500 font-medium">
                                                    {product.variants} Variants
                                                </span>
                                                <ProductPrice productId={product.id} />
                                            </div>
                                            <span className="mt-2 block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-black dark:text-white group-hover:underline underline-offset-4">
                                                View Product →
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
