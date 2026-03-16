"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGetSingleArtsyProductQuery } from "@/lib/redux/api/artsyProductApi";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
    useAddToWishlistMutation,
    useCheckInWishlistQuery,
    useRemoveFromWishlistMutation,
    useGetWishlistQuery,
} from "@/lib/redux/api/wishlistApi";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useGetAllCouponsQuery } from "@/lib/redux/api/couponApi";
import { toast } from "react-hot-toast";
import { TbFidgetSpinner } from "react-icons/tb";
import { Minus, Plus, Facebook, Twitter, Linkedin, Share2, Star, Heart, Zap, Copy, CheckCheck } from "lucide-react"; // Import Icons
import Link from "next/link";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WishlistLoginModal } from "@/components/shared/WishlistLoginModal";

// --- Colors to match Listing Page ---
// --- Colors to match Listing Page ---
const THEME_GREEN = "bg-zinc-900 dark:bg-zinc-50";
const TEXT_GREEN = "text-zinc-900 dark:text-zinc-50";
const HOVER_GREEN = "hover:bg-zinc-800 dark:hover:bg-zinc-200";
const BORDER_GREEN = "border-zinc-900 dark:border-zinc-50";

export default function ArtsyProductDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);
    const { openSidebar } = useCartSidebar();

    const { data: productData, isLoading, isError } = useGetSingleArtsyProductQuery(id);
    const product = productData?.data;
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");

    const { data: couponsData } = useGetAllCouponsQuery();
    const activeCoupons = couponsData?.data?.filter(c => new Date(c.expireDate) > new Date()) || [];

    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const handleCopy = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleIncrement = () => setQuantity((prev) => prev + 1);
    const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

    // --- Wishlist Logic ---
    const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });
    const [addToWishlist] = useAddToWishlistMutation();
    const [removeFromWishlist] = useRemoveFromWishlistMutation();

    const wishlistItem = useMemo(() => {
        if (!product || !wishlistData?.data || !Array.isArray(wishlistData.data)) return null;
        return wishlistData.data.find((item: any) => String(item.productId) === String(product._id));
    }, [wishlistData, product]);

    const isWithlisted = !!wishlistItem;

    const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);

    const handleWishlistToggle = async () => {
        if (!user) {
            setIsWishlistModalOpen(true);
            return;
        }

        if (!product) return;

        try {
            if (isWithlisted) {
                if (!wishlistItem?._id) {
                    console.error("Cannot remove: Missing wishlist item ID");
                    return;
                }
                await removeFromWishlist(wishlistItem._id).unwrap();
            } else {
                await addToWishlist({
                    productId: product._id,
                    productType: "artsy",
                    productName: product.title,
                    productImage: product.image,
                    productPrice: product.sellingPrice,
                }).unwrap();
            }
        } catch (error: any) {
            // Error suppressed
        }
    };

    const handleAddToCart = () => {
        if (!product) return;

        const cartItem = {
            _id: product._id,
            productTitle: product.title,
            name: product.title,
            price: product.sellingPrice,
            image: product.image,
            category: typeof product.category === 'object' ? product.category?.name : product.category,
            description: product.description,
            productType: "artsy",
            sku: product.sku,
            quantity: quantity,
        };

        dispatch(addToCart(cartItem));
        toast.success("Added to cart");
        openSidebar();
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-white dark:bg-black">
                <TbFidgetSpinner className="h-10 w-10 animate-spin text-zinc-300 dark:text-zinc-700" />
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="flex h-screen flex-col items-center justify-center space-y-4 bg-white dark:bg-black text-center">
                <h2 className="text-xl text-zinc-800 dark:text-zinc-200">Product not found</h2>
                <Link
                    href="/artist-products"
                    className="text-sm font-bold underline hover:text-[#1f4d25] dark:hover:text-green-400 dark:text-zinc-400"
                >
                    Back to Collection
                </Link>
            </div>
        );
    }

    // Dynamic Discount Logic
    const originalPrice = product.price || product.sellingPrice;
    const hasDiscount = originalPrice > product.sellingPrice;
    const discountPercentage = hasDiscount
        ? Math.round(((originalPrice - product.sellingPrice) / originalPrice) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans pt-24 pb-20 transition-colors">

            <WishlistLoginModal
                isOpen={isWishlistModalOpen}
                onClose={() => setIsWishlistModalOpen(false)}
            />

            {/* Header / Breadcrumb */}
            <div className="container mx-auto px-4 lg:px-8 mb-8 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                    <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Home</Link>
                    <span>/</span>
                    <Link href="/artist-products" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Artist Products</Link>
                    <span>/</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-bold truncate max-w-[200px]">{product.title}</span>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 md:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20">

                    {/* --- Left: Image --- */}
                    <div className="relative">
                        {/* Discount Badge */}
                        {hasDiscount && (
                            <div className={`absolute top-4 left-4 z-10 ${THEME_GREEN} text-white dark:text-black text-xs font-bold w-12 h-12 flex items-center justify-center rounded-full shadow-md`}>
                                -{discountPercentage}%
                            </div>
                        )}
                        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-10 flex items-center justify-center h-[500px]">
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <div className="text-zinc-300 dark:text-zinc-600 italic text-xl">No Image Available</div>
                            )}
                        </div>
                    </div>

                    {/* --- Right: Details --- */}
                    <div className="flex flex-col">
                        <h1 className="text-3xl md:text-4xl font-medium text-zinc-900 dark:text-white mb-2 leading-tight">
                            {product.title}
                        </h1>

                        <div className="flex items-center gap-1 mb-4 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            <div className="flex text-amber-500">
                                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                            </div>
                            <span className="ml-2 py-0.5 px-2 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-600 dark:text-zinc-300">IN STOCK</span>
                        </div>

                        <div className="flex items-center gap-4 mb-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                            {hasDiscount && (
                                <span className="text-zinc-400 dark:text-zinc-500 line-through text-2xl font-light">${originalPrice}</span>
                            )}
                            <span className={`${TEXT_GREEN} text-3xl font-bold`}>${product.sellingPrice}</span>
                        </div>

                        {/* Active Coupons Display - Sleek Design */}
                        {activeCoupons.length > 0 && (
                            <div className="mb-8 space-y-3">
                                {activeCoupons.map((coupon) => (
                                    <div 
                                        key={coupon._id} 
                                        onClick={() => handleCopy(coupon.code)}
                                        className="group cursor-pointer flex items-center gap-4 bg-zinc-50 dark:bg-zinc-900/50 p-3 border border-zinc-200 dark:border-zinc-800 hover:border-black dark:hover:border-white transition-all duration-300 rounded-none h-14"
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

                        <div className="prose prose-sm text-zinc-600 dark:text-zinc-300 mb-8 leading-relaxed line-clamp-4">
                            <p>{product.description || "No description provided."}</p>
                        </div>

                        {/* Actions */}
                        <div className="space-y-6 mb-8 border-b border-zinc-100 dark:border-zinc-800 pb-8">
                            <div className=" gap-4">
                                {/* Quantity */}
                                <div className="flex items-center border border-zinc-300 dark:border-zinc-700 h-12 w-32">
                                    <button onClick={handleDecrement} className="px-4 h-full flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700">
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        value={quantity}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value);
                                            setQuantity(isNaN(val) || val < 1 ? 1 : val);
                                        }}
                                        className="flex-1 w-full text-center font-bold text-zinc-800 dark:text-white focus:outline-none h-full bg-transparent appearance-none"
                                    />
                                    <button onClick={handleIncrement} className="px-4 h-full flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-300 border-l border-zinc-200 dark:border-zinc-700">
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Buttons */}
                                <div className="flex gap-4 flex-1  mt-4">
                                    <Button
                                        onClick={handleAddToCart}
                                        className={`${THEME_GREEN} ${HOVER_GREEN} text-white dark:text-black h-12 w-full text-sm font-bold uppercase tracking-widest   shadow-sm`}
                                    >
                                        Add to Cart
                                    </Button>
                                    <button
                                        onClick={handleWishlistToggle}
                                        className={`h-12 w-14 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-none ${isWithlisted ? "text-red-500 border-red-200 bg-red-50" : "text-zinc-600 dark:text-zinc-300"}`}
                                    >
                                        <Heart className={`w-6 h-6 ${isWithlisted ? "fill-current" : ""}`} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Meta */}
                        <div className="space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                            <div className="flex gap-2">
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">SKU:</span>
                                <span>{product.sku || "N/A"}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">Category:</span>
                                <span className="capitalize">{typeof product.category === "object" ? product.category?.name : product.category}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- Tabs Section --- */}
                <div className="mt-20">
                    <Tabs defaultValue="description" className="w-full">
                        <TabsList className="w-full justify-start border-b border-zinc-200 dark:border-zinc-800 bg-transparent h-auto p-0 rounded-none gap-8 mb-8">
                            <TabsTrigger
                                value="description"
                                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-zinc-900 dark:data-[state=active]:border-white data-[state=active]:text-zinc-900 dark:data-[state=active]:text-white rounded-none px-0 py-4 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wide text-sm hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
                            >
                                Description
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="description" className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-sm max-w-4xl">
                            <p className="mb-4 text-lg font-medium text-zinc-800 dark:text-zinc-200">Product Details</p>
                            <p>{product.description || "No specific description available."}</p>
                            <p className="mt-4">
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                            </p>
                        </TabsContent>

                    </Tabs>
                </div>

                {/* --- Related Products (Mock) --- */}
                <div className="mt-20 mb-10">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-8 uppercase tracking-wide border-l-4 border-zinc-900 dark:border-white pl-4">
                        Related Products
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 opacity-60 pointer-events-none grayscale">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 h-64 flex items-center justify-center">
                                <span className="text-zinc-300 dark:text-zinc-600">Product Placeholder {i}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
