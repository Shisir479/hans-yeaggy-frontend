"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, ShoppingBag } from "lucide-react";
import { useGetPrintfulStoreProductQuery } from "@/lib/redux/api/printfulApi";
import { useAppDispatch } from "@/lib/redux/hooks";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { toast } from "react-hot-toast";

export default function MerchDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { openSidebar } = useCartSidebar();

    const { data: storeProductData, isLoading, isError } = useGetPrintfulStoreProductQuery(id, {
        skip: !id,
    });

    const productResult = storeProductData?.data?.result || storeProductData?.result;
    const syncProduct = productResult?.sync_product;
    const syncVariants = productResult?.sync_variants || [];

    const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
    const [quantity, setQuantity] = useState(1);

    // Set default selected variant
    useEffect(() => {
        if (syncVariants.length > 0 && selectedVariantId === null) {
            setSelectedVariantId(syncVariants[0].id);
        }
    }, [syncVariants, selectedVariantId]);

    const selectedVariant = useMemo(() => {
        return syncVariants.find((v: any) => v.id === selectedVariantId) || syncVariants[0];
    }, [selectedVariantId, syncVariants]);

    // Main Display Image -> Use variant file mockup if available, else product thumbnail, else variant product image
    const displayImage = useMemo(() => {
        if (selectedVariant) {
            const mockupFile = selectedVariant.files?.find((f: any) => f.type === 'mockup' || f.type === 'preview');
            if (mockupFile?.preview_url || mockupFile?.url) {
                return mockupFile.preview_url || mockupFile.url;
            }
            if (selectedVariant.product?.image) return selectedVariant.product.image;
        }
        return syncProduct?.thumbnail_url || "/placeholder.jpg";
    }, [selectedVariant, syncProduct]);

    const handleAddToCart = () => {
        if (!selectedVariant) return;

        const cartItem = {
            _id: `merch-${selectedVariant.id}`,
            id: selectedVariant.id, // Must pass id as it's required by CartItem type logic elsewhere
            productType: "merch",
            name: selectedVariant.name || syncProduct.name,
            productTitle: syncProduct.name,
            price: parseFloat(selectedVariant.retail_price) || 0,
            quantity: quantity,
            image: displayImage,
            category: { _id: "merch", name: "Merch" } as any,
            sku: selectedVariant.sku,
            variant_id: selectedVariant.product.variant_id, // Important for Printful checkout
            external_variant_id: selectedVariant.external_id || selectedVariant.id.toString(), // The sync variant ID
            selectedOptions: {
                variant_name: selectedVariant.name,
            }
        };

        dispatch(addToCart(cartItem));
        openSidebar();
        toast.success("Added to cart!");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-50 dark:bg-zinc-950">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-900 dark:text-zinc-100" />
            </div>
        );
    }

    if (isError || !syncProduct) {
        return (
            <div className="min-h-screen py-20 px-4 flex flex-col items-center justify-center bg-gray-50 dark:bg-zinc-950">
                <div className="bg-white dark:bg-zinc-900 p-8 text-center max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <p className="text-red-500 mb-6 font-medium">Failed to load product details.</p>
                    <button
                        onClick={() => router.back()}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-semibold uppercase text-sm w-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Breadcrumb */}
                <button
                    onClick={() => router.push('/merch')}
                    className="group flex gap-2 items-center text-sm text-zinc-500 hover:text-black dark:hover:text-white mb-8 transition-colors font-medium uppercase tracking-wider"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Merch
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
                    {/* Left Column - Image */}
                    <div className="flex flex-col gap-4">
                        <div className="relative w-full aspect-square bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                            <Image
                                src={displayImage}
                                alt={syncProduct.name}
                                fill
                                className="object-cover p-2"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                priority
                            />
                        </div>

                        {/* Thumbnails of variants (if different images exist) */}
                        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
                            {syncVariants.filter((v: any) => v.files?.some((f: any) => f.type === 'mockup' || f.type === 'preview') || v.product?.image).slice(0, 6).map((variant: any) => {
                                const imgUrl = variant.files?.find((f: any) => f.type === 'mockup' || f.type === 'preview')?.preview_url || variant.product?.image;
                                if (!imgUrl) return null;

                                return (
                                    <button
                                        key={variant.id}
                                        onClick={() => setSelectedVariantId(variant.id)}
                                        className={`relative w-24 h-24 flex-shrink-0 border-2 transition-all ${selectedVariantId === variant.id
                                            ? "border-black dark:border-white opacity-100"
                                            : "border-transparent opacity-60 hover:opacity-100"
                                            }`}
                                    >
                                        <Image
                                            src={imgUrl}
                                            alt={variant.name}
                                            fill
                                            className="object-cover bg-white dark:bg-zinc-900"
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="flex flex-col">
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-4 tracking-tight uppercase">
                            {syncProduct.name}
                        </h1>

                        <div className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-8">
                            {selectedVariant ? (
                                <>
                                    <span className="text-zinc-500 text-lg mr-1">$</span>
                                    {selectedVariant.retail_price}
                                    <span className="text-sm font-normal text-zinc-500 ml-2 uppercase tracking-wider">{selectedVariant.currency}</span>
                                </>
                            ) : (
                                "Price unavailable"
                            )}
                        </div>

                        <div className="space-y-8 flex-1">
                            {/* Variant Selection */}
                            {syncVariants.length > 1 && (
                                <div>
                                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-3">
                                        Select Option
                                    </label>
                                    <select
                                        value={selectedVariantId || ""}
                                        onChange={(e) => setSelectedVariantId(Number(e.target.value))}
                                        className="w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-4 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors shadow-sm cursor-pointer appearance-none rounded-none"
                                    >
                                        {syncVariants.map((variant: any) => (
                                            <option key={variant.id} value={variant.id}>
                                                {variant.name} - ${variant.retail_price} {variant.currency}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Quantity */}
                            <div>
                                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-3">
                                    Quantity
                                </label>
                                <div className="flex items-center border border-zinc-300 dark:border-zinc-700 w-fit bg-white dark:bg-zinc-900 rounded-none shadow-sm">
                                    <button
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="px-5 py-3 text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                                    >
                                        -
                                    </button>
                                    <span className="w-12 text-center text-sm font-bold border-x border-zinc-200 dark:border-zinc-800 py-3">
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={() => setQuantity((q) => q + 1)}
                                        className="px-5 py-3 text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Action */}
                            <button
                                onClick={handleAddToCart}
                                disabled={!selectedVariant}
                                className="w-full bg-black dark:bg-white text-white dark:text-black py-5 text-sm font-bold uppercase tracking-widest hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-xl shadow-black/10 dark:shadow-white/10"
                            >
                                <ShoppingBag className="w-5 h-5" />
                                Add to Cart
                            </button>

                            <div className="pt-8 mt-8 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                                {selectedVariant?.product?.name && (
                                    <p className="mb-4 text-black dark:text-white font-medium uppercase tracking-wide text-xs">
                                        Base Product: {selectedVariant.product.name}
                                    </p>
                                )}
                                <p>
                                    This product is made especially for you as soon as you place an order, which is why it takes us a bit longer to deliver it to you. Making products on demand instead of in bulk helps reduce overproduction, so thank you for making thoughtful purchasing decisions!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
