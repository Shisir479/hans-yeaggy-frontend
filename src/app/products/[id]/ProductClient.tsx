"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShoppingBag, Heart, Zap, Copy, CheckCheck } from "lucide-react";
import { useGetAllCouponsQuery } from "@/lib/redux/api/couponApi";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { toast } from "react-hot-toast";
import {
    useAddToWishlistMutation,
    useRemoveFromWishlistMutation,
    useGetWishlistQuery,
} from "@/lib/redux/api/wishlistApi";
import { WishlistLoginModal } from "@/components/shared/WishlistLoginModal";

export default function ProductClient({ initialData, id }: { initialData: any, id: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dispatch = useAppDispatch();
    const { openSidebar } = useCartSidebar();

    const { data: couponsData } = useGetAllCouponsQuery();
    const activeCoupons = couponsData?.data?.filter(c => new Date(c.expireDate) > new Date()) || [];

    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const handleCopy = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const productResult = initialData?.data?.result || initialData?.result;
    const syncProduct = productResult?.sync_product;
    const syncVariants = productResult?.sync_variants || [];

    const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const user = useAppSelector((state) => state.auth.user);
    const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });
    const [addToWishlist] = useAddToWishlistMutation();
    const [removeFromWishlist] = useRemoveFromWishlistMutation();

    const targetProductId = syncProduct?.id?.toString() || id;

    const wishlistItem = useMemo(() => {
        if (!wishlistData?.data || !Array.isArray(wishlistData.data)) return null;

        // Find if this specific variant is in wishlist
        const expectedProductId = selectedVariantId ? `${targetProductId}_${selectedVariantId}` : targetProductId;

        return wishlistData.data.find(
            (item: any) => String(item.productId) === String(expectedProductId)
        );
    }, [wishlistData, targetProductId, selectedVariantId]);

    const isWithlisted = !!wishlistItem;

    const handleWishlistToggle = async () => {
        if (!user) {
            setIsWishlistModalOpen(true);
            return;
        }

        if (!syncProduct || !selectedVariant) return;

        try {
            if (isWithlisted) {
                if (!wishlistItem?._id) return;
                await removeFromWishlist(wishlistItem._id).unwrap();
            } else {
                const payload = {
                    productId: `${targetProductId}_${selectedVariant.id}`,
                    productType: "printful",
                    productName: selectedVariant.name || syncProduct.name,
                    productImage: displayImage || "",
                    productPrice: parseFloat(selectedVariant.retail_price) || 0,
                };
                await addToWishlist(payload).unwrap();
            }
        } catch (error: any) {
            console.error("Wishlist error:", error);
            toast.error("Failed to update wishlist");
        }
    };

    // Set default selected variant: try URL param first, then cheapest option
    useEffect(() => {
        if (syncVariants.length > 0 && selectedVariantId === null) {
            const variantParam = searchParams.get("variant");
            if (variantParam) {
                const matchedVariant = syncVariants.find((v: any) => String(v.id) === variantParam);
                if (matchedVariant) {
                    setSelectedVariantId(matchedVariant.id);
                    return;
                }
            }

            const minPriceVariant = [...syncVariants].sort((a: any, b: any) => {
                const priceA = parseFloat(a.retail_price) || 0;
                const priceB = parseFloat(b.retail_price) || 0;
                return priceA - priceB;
            })[0];
            setSelectedVariantId(minPriceVariant.id);
        }
    }, [syncVariants, selectedVariantId, searchParams]);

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
            _id: `printful-${selectedVariant.id}`,
            id: selectedVariant.id, // Must pass id as it's required by CartItem type logic elsewhere
            productType: "printful",
            name: selectedVariant.name || syncProduct.name,
            productTitle: syncProduct.name,
            price: parseFloat(selectedVariant.retail_price) || 0,
            quantity: quantity,
            image: displayImage,
            category: { _id: "products", name: "Products" } as any,
            sku: selectedVariant.sku,
            variant_id: selectedVariant.product.variant_id, // Important for Printful checkout
            external_variant_id: selectedVariant.external_id || selectedVariant.id.toString(), // The sync variant ID
            selectedOptions: {
                variant_name: selectedVariant.name,
            },
            variant: selectedVariant.name.replace(syncProduct.name, '').replace(/^[ \-]+/, '').trim() || selectedVariant.name,
        };

        dispatch(addToCart(cartItem));
        openSidebar();
        toast.success("Added to cart!");
    };

    if (!syncProduct) {
        return (
            <div className="min-h-screen py-20 px-4 flex flex-col items-center justify-center bg-gray-50 dark:bg-zinc-950">
                <div className="bg-white dark:bg-zinc-900 p-8 text-center max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <p className="text-red-500 mb-6 font-medium">Failed to find product.</p>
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
            <div className="max-w-5xl mx-auto">
                <WishlistLoginModal
                    isOpen={isWishlistModalOpen}
                    onClose={() => setIsWishlistModalOpen(false)}
                />

                {/* Breadcrumb */}
                <button
                    onClick={() => router.push('/products')}
                    className="group flex gap-2 items-center text-xs text-zinc-500 hover:text-black dark:hover:text-white mb-6 transition-colors font-medium uppercase tracking-wider"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Products
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
                    {/* Left Column - Image */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <div className="relative w-full max-w-[500px] aspect-square bg-white dark:bg-zinc-900 mx-auto">
                            <Image
                                src={displayImage}
                                alt={syncProduct.name}
                                fill
                                className="object-cover p-2"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                priority
                            />
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="lg:col-span-5 flex flex-col">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-2 tracking-tight uppercase">
                            {syncProduct.name}
                        </h1>

                        <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-6">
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

                        {/* Active Coupons Display - Sleek Design */}
                        {activeCoupons.length > 0 && (
                            <div className="mb-10 space-y-3">
                                {activeCoupons.map((coupon) => (
                                    <div 
                                        key={coupon._id} 
                                        onClick={() => handleCopy(coupon.code)}
                                        className="group cursor-pointer flex items-center gap-4 bg-zinc-50 dark:bg-zinc-900/50 p-3 border border-zinc-200 dark:border-zinc-800 hover:border-black dark:hover:border-white transition-all duration-300 rounded-none"
                                    >
                                        <div className="flex-shrink-0 w-8 h-8 bg-black dark:bg-white text-white dark:text-black flex items-center justify-center rounded-none transition-transform group-hover:scale-105">
                                            <Zap className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 italic mb-1 uppercase tracking-tight">
                                                Get {coupon.type === 'percentage' ? `${coupon.discountAmount}%` : `$${coupon.discountAmount}`} reduction on your order
                                            </p>
                                            <p className="text-[9px] text-zinc-500 font-medium">
                                                {coupon.minimumPurchaseAmount > 0 
                                                  ? `Valid on orders over $${coupon.minimumPurchaseAmount}` 
                                                  : "No minimum purchase required"}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 pr-1">
                                            <span className="font-mono text-[10px] bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 rounded-none tracking-widest font-bold group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors min-w-[70px] text-center">
                                                {copiedCode === coupon.code ? "COPIED" : coupon.code}
                                            </span>
                                            {copiedCode === coupon.code ? (
                                                <CheckCheck className="w-3 h-3 text-green-600" />
                                            ) : (
                                                <Copy className="w-3 h-3 text-zinc-400" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="space-y-8 flex-1">
                            {/* Variant Selection */}
                            {syncVariants.length > 1 && (
                                <div>
                                    <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                                        Select Option
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedVariantId || ""}
                                            onChange={(e) => setSelectedVariantId(Number(e.target.value))}
                                            className="w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-3 pr-10 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors shadow-sm cursor-pointer appearance-none rounded-none"
                                            onMouseDown={() => setIsOpen(!isOpen)}
                                            onBlur={() => setIsOpen(false)}
                                        >
                                            {syncVariants.map((variant: any) => (
                                                <option key={variant.id} value={variant.id}>
                                                    {variant.name} - ${variant.retail_price} {variant.currency}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500 dark:text-zinc-400">
                                            {isOpen ? (
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                                </svg>
                                            ) : (
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Quantity */}
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                                    Quantity
                                </label>
                                <div className="flex items-center border border-zinc-300 dark:border-zinc-700 h-10 w-32 bg-white dark:bg-zinc-800 ">
                                    <button
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-r border-zinc-200 dark:border-zinc-700"
                                    >
                                        -
                                    </button>
                                    <span className="flex-1 w-full text-center font-bold text-gray-900 dark:text-white focus:outline-none h-full bg-transparent appearance-none flex items-center justify-center">
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={() => setQuantity((q) => q + 1)}
                                        className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-l border-zinc-200 dark:border-zinc-700"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 mt-6">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={!selectedVariant}
                                    className="flex-1 md:h-12 h-10 md:text-sm font-bold uppercase tracking-wide bg-black dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <ShoppingBag className="w-5 h-5 mr-2" />
                                    Add to Cart
                                </button>
                                <button
                                    onClick={handleWishlistToggle}
                                    className={`md:w-12 w-10 md:h-12 h-10 flex items-center justify-center border-2 transition-colors duration-300 shadow-sm ${isWithlisted
                                        ? "border-red-500 text-red-500 bg-red-50 dark:bg-red-500/10"
                                        : "border-black dark:border-white text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
                                        }`}
                                >
                                    <Heart className="md:w-5 w-4 md:h-5 h-4" fill={isWithlisted ? "currentColor" : "none"} />
                                </button>
                            </div>

                            <div className="pt-8 mt-8 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                                {selectedVariant?.product?.name && (
                                    <p className="mb-4 text-black dark:text-white font-medium uppercase tracking-wide text-xs">
                                        Base Product: {selectedVariant.product.name}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
