"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import { useGetPrintfulStoreProductsQuery } from "@/lib/redux/api/printfulApi";

export default function MerchGalleryPage() {
    const [searchTerm, setSearchTerm] = useState("");

    const { data: storeProductsData, isLoading, isError } = useGetPrintfulStoreProductsQuery({});

    const products = storeProductsData?.data?.result || storeProductsData?.result || [];

    const filteredProducts = products.filter((product: any) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
                        Exclusive Merchandise
                    </h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
                        Discover our collection of premium quality apparel and accessories featuring custom artwork and designs.
                    </p>
                </div>

                <div className="flex justify-center mb-12">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-none focus:outline-none focus:border-black dark:focus:border-white transition-colors text-sm shadow-sm"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-zinc-900 dark:text-zinc-100" />
                    </div>
                ) : isError ? (
                    <div className="text-center text-red-500 py-12 bg-red-50 dark:bg-red-950/20 rounded-none border border-red-100 dark:border-red-900/30">
                        <p>Failed to load products. Please try again later.</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-none border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <p className="text-zinc-500 dark:text-zinc-400 text-lg">No products found matching your search.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {filteredProducts.map((product: any) => (
                            <Link key={product.id} href={`/merch/${product.id}`} className="group block">
                                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-none shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden h-full flex flex-col">
                                    <div className="relative w-full aspect-square bg-zinc-100 border-b border-zinc-100 dark:border-zinc-800">
                                        {product.thumbnail_url ? (
                                            <Image
                                                src={product.thumbnail_url}
                                                alt={product.name}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2 line-clamp-2 uppercase tracking-wide group-hover:text-black dark:group-hover:text-white transition-colors">
                                                {product.name}
                                            </h3>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                                            <span className="text-xs text-zinc-500 font-medium">
                                                {product.variants} Variants
                                            </span>
                                            <span className="text-xs font-bold uppercase tracking-wider text-black dark:text-white group-hover:underline underline-offset-4">
                                                View Product
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
