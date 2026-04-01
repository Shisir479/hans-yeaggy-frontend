"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
    useAddToWishlistMutation,
    useRemoveFromWishlistMutation,
    useGetWishlistQuery,
} from "@/lib/redux/api/wishlistApi";
import { useSendEmailToFriendMutation } from "@/lib/redux/api/emailToFriendApi";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useGetAllCouponsQuery } from "@/lib/redux/api/couponApi";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { useCheckoutSidebar } from "@/hooks/use-checkout-sidebar";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    ImageIcon,
    Box,
    ShieldCheck,
    Smartphone,
    Mail,
    Heart,
    X,
    Zap,
    ArrowRight,
    Copy,
    CheckCheck,
} from "lucide-react";
import LivePreviewARModal from "@/components/preview/LivePreviewARModal";
import WallPreviewTool from "@/components/preview/RoomPreview";
import GlassMagnifier from "@/components/ui/glass-magnifier";
import { WishlistLoginModal } from "@/components/shared/WishlistLoginModal";

// --- Types ---
interface LabelType {
    key: string;
    value: string;
}

interface ProductSize {
    width: number;
    height: number;
}

interface Product {
    sku: string;
    name: string;
    description_short?: string;
    labels: LabelType[];
    product_size?: ProductSize;
    image_url_1?: string;
    total_price: number;
    per_item_price: number;
    product_guid?: string;
    variant_id?: string;
    external_variant_id?: string;
}

interface PageImage {
    guid: string;
    title: string;
    description: string;
    public_preview_uri: string;
    public_thumbnail_uri: string;
    products: Product[];
}

const getUniqueValues = (key: string, products: Product[]): string[] => {
    const values = new Set<string>();
    const key_lower = key.toLowerCase();
    products.forEach((product) => {
        product.labels.forEach((label) => {
            const lk_lower = label.key.toLowerCase();
            if (lk_lower === key_lower || lk_lower.replace(/\s/g, '') === key_lower.replace(/\s/g, '')) {
                values.add(label.value);
            }
        });
    });
    return Array.from(values);
};

export default function ProductDetailClient({ initialImage }: { initialImage: PageImage }) {
    const image = initialImage;
    const id = image.guid;
    const dispatch = useAppDispatch();
    const { openSidebar, isOpen: isCartOpen } = useCartSidebar();
    const { isOpen: isCheckoutOpen } = useCheckoutSidebar();

    const { data: couponsData } = useGetAllCouponsQuery();
    const activeCoupons = couponsData?.data?.filter(c => new Date(c.expireDate) > new Date()) || [];

    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const handleCopy = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    // State for Preview Tools
    const [isAROpen, setIsAROpen] = useState(false);
    const [isWallViewOpen, setIsWallViewOpen] = useState(false);
    const [isZoomOpen, setIsZoomOpen] = useState(false);

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // --- Email Share Logic ---
    const { user, token } = useAppSelector((state) => state.auth);
    const [sendEmailToFriend, { isLoading: isSendingEmail }] = useSendEmailToFriendMutation();
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
    const [emailForm, setEmailForm] = useState({
        senderName: "",
        friendEmail: "",
        message: "I found this artwork and thought you might like it!",
    });

    // Pre-fill sender name from Redux
    useEffect(() => {
        if (user) {
            const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
            if (name) setEmailForm((prev) => ({ ...prev, senderName: name }));
        }
    }, [user]);

    const [selections, setSelections] = useState({
        type: "",
        media: "",
        style: "",
        collection: "",
        frameSize: "",
        frame: "",
        baseMat: "",
        glazing: "",
    });

    const searchParams = useSearchParams();

    // Handle Pre-selection from URL or set default
    useEffect(() => {
        if (!image) return;

        const preselectSku = searchParams.get("sku");

        if (preselectSku && image.products && image.products.length > 0) {
            const foundProduct = image.products.find((p: Product) => p.sku === preselectSku);
            if (foundProduct) {
                const getVal = (k: string) =>
                    foundProduct.labels.find((l: LabelType) => l.key === k)?.value || "";
                setSelections({
                    type: getVal("type") || "",
                    media: getVal("media") || "",
                    style: getVal("style") || "",
                    collection: getVal("collection") || "",
                    frameSize: getVal("frame size") || "",
                    frame: getVal("frame") || "",
                    baseMat: getVal("base mat") || "",
                    glazing: getVal("glazing") || "",
                });
                return;
            }
        }

        // Default Fallback: Select the product with the minimum price (Starting From)
        if (image.products && image.products.length > 0) {
            // Find the cheapest product
            const cheapestProduct = [...image.products].sort((a, b) => {
                const priceA = a.total_price || a.per_item_price || (a as any).price || 0;
                const priceB = b.total_price || b.per_item_price || (b as any).price || 0;
                return priceA - priceB;
            })[0];

            if (cheapestProduct && !selections.type && !selections.media) {
                const getVal = (k: string) => {
                    const k_lower = k.toLowerCase();
                    return cheapestProduct.labels.find((l: LabelType) =>
                        l.key.toLowerCase() === k_lower || l.key.toLowerCase().replace(/\s/g, '') === k_lower.replace(/\s/g, '')
                    )?.value || "";
                };
                setSelections({
                    type: getVal("type") || "",
                    media: getVal("media") || "",
                    style: getVal("style") || "",
                    collection: getVal("collection") || "",
                    frameSize: getVal("frame size") || "",
                    frame: getVal("frame") || "",
                    baseMat: getVal("base mat") || "",
                    glazing: getVal("glazing") || "",
                });
            }
        }
    }, [searchParams, image]);

    const [orderForm, setOrderForm] = useState<boolean>(false);

    // ⭐ NEW: Quantity State
    const [quantity, setQuantity] = useState(1);
    const handleIncrement = () => setQuantity((prev) => prev + 1);
    const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

    const getFilteredProducts = (
        sourceProducts: Product[],
        criteria: Partial<typeof selections>
    ) => {
        return sourceProducts.filter((product) => {
            return Object.entries(criteria).every(([key, value]) => {
                if (!value) return true;
                const labelKey = (key === "baseMat" ? "base mat" : key === "frameSize" ? "frame size" : key).toLowerCase();
                return product.labels.some((label) => {
                    const lk_lower = label.key.toLowerCase();
                    return (lk_lower === labelKey || lk_lower.replace(/\s/g, '') === labelKey.replace(/\s/g, '')) &&
                        label.value === value;
                });
            });
        });
    };

    // --- Cascading Product Pools & Dynamic Options ---
    const allProducts = useMemo(() => image?.products || [], [image]);

    const allTypes = useMemo(() => getUniqueValues("type", allProducts), [allProducts]);
    const productsAfterType = useMemo(() => {
        if (allTypes.length === 0) return allProducts;
        return selections.type ? getFilteredProducts(allProducts, { type: selections.type }) : [];
    }, [allProducts, selections.type, allTypes]);

    const allMedia = useMemo(() => getUniqueValues("media", productsAfterType), [productsAfterType]);
    const productsAfterMedia = useMemo(() => {
        if (allMedia.length === 0) return productsAfterType;
        return selections.media ? getFilteredProducts(productsAfterType, { media: selections.media }) : [];
    }, [productsAfterType, selections.media, allMedia]);

    const allStyles = useMemo(() => getUniqueValues("style", productsAfterMedia), [productsAfterMedia]);
    const productsAfterStyle = useMemo(() => {
        if (allStyles.length === 0) return productsAfterMedia;
        return selections.style ? getFilteredProducts(productsAfterMedia, { style: selections.style }) : [];
    }, [productsAfterMedia, selections.style, allStyles]);

    const allCollections = useMemo(() => getUniqueValues("collection", productsAfterStyle), [productsAfterStyle]);
    const productsAfterCollection = useMemo(() => {
        if (allCollections.length === 0) return productsAfterStyle;
        return selections.collection ? getFilteredProducts(productsAfterStyle, { collection: selections.collection }) : [];
    }, [productsAfterStyle, selections.collection, allCollections]);

    const allFrameSizes = useMemo(() => getUniqueValues("frame size", productsAfterCollection), [productsAfterCollection]);
    const productsAfterFrameSize = useMemo(() => {
        if (allFrameSizes.length === 0) return productsAfterCollection;
        return selections.frameSize ? getFilteredProducts(productsAfterCollection, { frameSize: selections.frameSize }) : [];
    }, [productsAfterCollection, selections.frameSize, allFrameSizes]);

    const allFrames = useMemo(() => getUniqueValues("frame", productsAfterFrameSize), [productsAfterFrameSize]);
    const productsAfterFrame = useMemo(() => {
        if (allFrames.length === 0) return productsAfterFrameSize;
        return selections.frame ? getFilteredProducts(productsAfterFrameSize, { frame: selections.frame }) : [];
    }, [productsAfterFrameSize, selections.frame, allFrames]);

    const allBaseMats = useMemo(() => getUniqueValues("base mat", productsAfterFrame), [productsAfterFrame]);
    const productsAfterBaseMat = useMemo(() => {
        if (allBaseMats.length === 0) return productsAfterFrame;
        return selections.baseMat ? getFilteredProducts(productsAfterFrame, { baseMat: selections.baseMat }) : [];
    }, [productsAfterFrame, selections.baseMat, allBaseMats]);

    const allGlazings = useMemo(() => getUniqueValues("glazing", productsAfterBaseMat), [productsAfterBaseMat]);

    const filteredProducts = useMemo(() => {
        if (!image?.products) return [];
        return getFilteredProducts(image.products, selections);
    }, [image, selections]);

    const handleDropdownChange = useCallback((field: string, value: string) => {
        setSelections((prev) => {
            const newSelections = { ...prev, [field]: value };
            if (field === "type")
                return { ...newSelections, media: "", style: "", collection: "", frameSize: "", frame: "", baseMat: "", glazing: "" };
            if (field === "media")
                return { ...newSelections, style: "", collection: "", frameSize: "", frame: "", baseMat: "", glazing: "" };
            if (field === "style")
                return { ...newSelections, collection: "", frameSize: "", frame: "", baseMat: "", glazing: "" };
            if (field === "collection")
                return { ...newSelections, frameSize: "", frame: "", baseMat: "", glazing: "" };
            if (field === "frameSize")
                return { ...newSelections, frame: "", baseMat: "", glazing: "" };
            if (field === "frame") return { ...newSelections, baseMat: "", glazing: "" };
            if (field === "baseMat") return { ...newSelections, glazing: "" };
            return newSelections;
        });
        setOrderForm(false);
    }, []);

    // --- FINAL PRODUCT CALCULATION ---
    const finalProduct = useMemo(() => {
        if (filteredProducts.length === 0) return null;
        if (allTypes.length > 0 && !selections.type) return null;
        if (allMedia.length > 0 && !selections.media) return null;
        if (allStyles.length > 0 && !selections.style) return null;
        if (allCollections.length > 0 && !selections.collection) return null;
        return filteredProducts[0];
    }, [filteredProducts, selections, allTypes, allMedia, allStyles, allCollections]);

    const selectedImage = useMemo(() => {
        if (!image) return "";
        if (finalProduct && finalProduct.image_url_1) return finalProduct.image_url_1;
        return image.public_preview_uri;
    }, [finalProduct, image]);

    // --- Sync URL with selected SKU ---
    useEffect(() => {
        try {
            const currentUrl = new URL(window.location.href);
            if (finalProduct?.sku) {
                currentUrl.searchParams.set("sku", finalProduct.sku);
                window.history.replaceState(null, "", currentUrl.toString());
            }
        } catch (err) {
            console.error("Error updating URL:", err);
        }
    }, [finalProduct?.sku]);

    // --- Wishlist Logic ---
    const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });
    const [addToWishlist] = useAddToWishlistMutation();
    const [removeFromWishlist] = useRemoveFromWishlistMutation();

    const targetProductId = useMemo(() => {
        if (finalProduct?.sku) return `${image?.guid || id}_${finalProduct.sku}`;
        return image?.guid || id;
    }, [image, id, finalProduct]);

    const wishlistItem = useMemo(() => {
        if (!wishlistData?.data || !Array.isArray(wishlistData.data)) return null;
        return wishlistData.data.find(
            (item: any) => String(item.productId) === String(targetProductId)
        );
    }, [wishlistData, targetProductId]);

    const isWithlisted = !!wishlistItem;

    const handleWishlistToggle = async () => {
        if (!user) {
            setIsWishlistModalOpen(true);
            return;
        }
        if (!image) return;
        try {
            if (isWithlisted) {
                if (!wishlistItem?._id) return;
                await removeFromWishlist(wishlistItem._id).unwrap();
            } else {
                const payload = {
                    productId: targetProductId,
                    productType: "finerworks",
                    productName: selections.type || image.title || "Custom Art",
                    productImage: selectedImage || image.public_preview_uri || "",
                    productPrice: finalProduct?.total_price || 0,
                };
                await addToWishlist(payload).unwrap();
            }
        } catch (error: any) {
            console.error("Wishlist error:", error);
        }
    };

    const handleEmailShare = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error("Please log in to share artworks.");
            return;
        }

        try {
            let shareUrl = window.location.href;
            try {
                const currentUrl = new URL(window.location.href);
                if (finalProduct?.sku) currentUrl.searchParams.set("sku", finalProduct.sku);
                shareUrl = currentUrl.toString();
            } catch (err) {
                console.error("Error generating share URL:", err);
            }

            const payload = {
                senderName: emailForm.senderName || "Art Enthusiast",
                senderEmail: user.email,
                recipientEmails: [emailForm.friendEmail],
                productName: image?.title || "Fine Art",
                productUrl: shareUrl,
                imageUrl: selectedImage || image?.public_preview_uri || "",
                message: emailForm.message,
            };

            await sendEmailToFriend(payload).unwrap();
            toast.success("Email sent successfully!");
            setIsEmailModalOpen(false);
            setEmailForm((prev) => ({
                ...prev,
                message: "I found this artwork and thought you might like it!",
                friendEmail: "",
            }));
        } catch (error: any) {
            console.error("Share error:", error);
            toast.error(
                error?.data?.message || "Too many email requests, please try again after 1 hour"
            );
        }
    };

    const handleAddToCart = () => {
        if (!finalProduct || !image) return;

        const variantDetails = [
            {
                label: "Medium",
                value:
                    finalProduct.labels.find((l) => l.key === "media")?.value ||
                    selections.media ||
                    "Standard",
            },
            {
                label: "Size",
                value: finalProduct.product_size
                    ? `${finalProduct.product_size.width}x${finalProduct.product_size.height}`
                    : finalProduct.labels.find((l) => l.key === "collection")?.value ||
                    selections.collection ||
                    "Standard",
            },
            {
                label: "Finishing",
                value: (() => {
                    const frame = finalProduct.labels.find((l) => l.key === "frame")?.value;
                    const mat = finalProduct.labels.find((l) => l.key === "base mat")?.value;
                    if (frame) return frame + (mat ? ` + ${mat}` : "");
                    return "Just The Print";
                })(),
            },
        ];

        const cartProduct = {
            _id: finalProduct.sku,
            productTitle: image.title,
            name: finalProduct.name,
            price: finalProduct.total_price,
            category: "Art",
            image: selectedImage,
            sku: finalProduct.sku,
            productType: "finerworks",
            quantity: quantity,
            variantDetails: variantDetails,
            product_guid: finalProduct.product_guid,
            variant_id: finalProduct.variant_id,
            external_variant_id: finalProduct.external_variant_id,
        };

        dispatch(addToCart(cartProduct));
        openSidebar();
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white py-12 px-4 md:px-8 transition-colors duration-300">

            {/* Modals */}
            <WishlistLoginModal
                isOpen={isWishlistModalOpen}
                onClose={() => setIsWishlistModalOpen(false)}
            />
            <LivePreviewARModal
                isOpen={isAROpen}
                onClose={() => setIsAROpen(false)}
                imageSrc={selectedImage}
            />
            <WallPreviewTool
                isOpen={isWallViewOpen}
                onClose={() => setIsWallViewOpen(false)}
                productImage={selectedImage}
            />
            {isZoomOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 cursor-zoom-out"
                    onClick={() => setIsZoomOpen(false)}
                >
                    <Image
                        src={selectedImage}
                        alt="Zoom"
                        width={1400}
                        height={1400}
                        className="max-w-full max-h-[95vh] object-contain"
                    />
                </div>
            )}

            <div className="max-w-7xl mx-auto">
                <div className="grid lg:grid-cols-12 gap-10">

                    {/* --- LEFT COLUMN: Image & Tools (6/12 cols) --- */}
                    <div className="lg:col-span-6 flex flex-col items-center justify-start h-full">
                        <div className="relative w-full max-w-[500px] transition-colors duration-300">
                            <div className="relative w-full flex items-center justify-center aspect-square md:h-[500px]">
                                {selectedImage ? (
                                    <GlassMagnifier
                                        src={selectedImage}
                                        alt={image.title}
                                        className="w-full h-full flex items-center justify-center cursor-zoom-in"
                                        imageClassName="max-h-full max-w-full object-contain"
                                        magnifierWidth={180}
                                        magnifierHeight={180}
                                        zoomLevel={2}
                                        onClick={() => setIsZoomOpen(true)}
                                        disabled={isMobile}
                                    />
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full text-gray-300 dark:text-zinc-600 bg-gray-50 dark:bg-zinc-900">
                                        No Image Available
                                    </div>
                                )}
                            </div>
                            {/* Mobile-only Price (Below Image) */}
                            <div className="lg:hidden my-6">
                                <div className="flex flex-col items-center justify-center text-center">
                                    {finalProduct ? (
                                        <div className="flex flex-col items-center">
                                            <span className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
                                                ${(finalProduct.total_price || (finalProduct as any).price || 0).toFixed(2)}
                                            </span>
                                            <span className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-widest mt-1">
                                                In Stock • Ready to ship
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-xl font-bold text-gray-400 dark:text-zinc-600 italic">
                                            Configure to see price
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Visual Tools Bar */}
                        <div className="flex items-center justify-center md:gap-8 gap-4 w-full mt-8 md:px-6">
                            <button
                                onClick={() => setIsAROpen(true)}
                                className="flex flex-col md:p-2 items-center gap-3 group"
                            >
                                <div className="p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black transition-all duration-300 shadow-sm">
                                    <Smartphone size={24} strokeWidth={2} />
                                </div>
                                <span className="text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 group-hover:underline transition-colors duration-300">
                                    Live AR
                                </span>
                            </button>

                            <button
                                onClick={() => setIsWallViewOpen(true)}
                                className="flex flex-col md:p-2 items-center gap-3 group"
                            >
                                <div className="p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black transition-all duration-300 shadow-sm">
                                    <ImageIcon size={24} strokeWidth={2} />
                                </div>
                                <span className="text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 group-hover:underline transition-colors duration-300">
                                    Wall View
                                </span>
                            </button>

                            <button
                                onClick={handleWishlistToggle}
                                disabled={!finalProduct}
                                className={`flex flex-col md:p-2 items-center gap-3 group ${!finalProduct ? "opacity-30 cursor-not-allowed pointer-events-none" : ""}`}
                            >
                                <div
                                    className={`p-2 border-2 ${isWithlisted
                                        ? "bg-red-50 border-red-500 text-red-500"
                                        : "border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black"
                                        } transition-all duration-300 shadow-sm`}
                                >
                                    <Heart
                                        size={24}
                                        strokeWidth={2}
                                        fill={isWithlisted ? "currentColor" : "none"}
                                    />
                                </div>
                                <span
                                    className={`text-xs uppercase tracking-wide font-bold ${isWithlisted ? "text-red-500" : "text-gray-900 dark:text-zinc-100"
                                        } group-hover:underline transition-colors duration-300`}
                                >
                                    {isWithlisted ? "Saved" : "Favorites"}
                                </span>
                            </button>

                            <button
                                onClick={() => setIsEmailModalOpen(true)}
                                className="flex flex-col md:p-2 items-center gap-3 group"
                            >
                                <div className="p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black transition-all duration-300 shadow-sm">
                                    <Mail size={24} strokeWidth={2} />
                                </div>
                                <span className="text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 group-hover:underline transition-colors duration-300">
                                    Email a Friend
                                </span>
                            </button>
                        </div>

                        {/* Email Modal */}
                        {isEmailModalOpen && (
                            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
                                <div className="bg-white dark:bg-zinc-900 border-2 border-black dark:border-white p-6 md:p-8 w-full max-w-md relative shadow-2xl">
                                    <button
                                        onClick={() => setIsEmailModalOpen(false)}
                                        className="absolute top-4 right-4 p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        <X size={20} />
                                    </button>

                                    <h3 className="text-xl font-serif font-bold mb-6 text-center uppercase tracking-wide">
                                        Share Work
                                    </h3>

                                    <form onSubmit={handleEmailShare} className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                                                Your Name
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full border-b-2 border-gray-300 focus:border-black dark:focus:border-white bg-transparent outline-none py-2 transition-colors"
                                                value={emailForm.senderName}
                                                onChange={(e) =>
                                                    setEmailForm({ ...emailForm, senderName: e.target.value })
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                                                Friend&apos;s Email
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                className="w-full border-b-2 border-gray-300 focus:border-black dark:focus:border-white bg-transparent outline-none py-2 transition-colors"
                                                value={emailForm.friendEmail}
                                                onChange={(e) =>
                                                    setEmailForm({ ...emailForm, friendEmail: e.target.value })
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                                                Message
                                            </label>
                                            <textarea
                                                className="w-full border-2 border-gray-200 focus:border-black dark:focus:border-white bg-transparent outline-none p-3 h-24 resize-none transition-colors text-sm"
                                                value={emailForm.message}
                                                onChange={(e) =>
                                                    setEmailForm({ ...emailForm, message: e.target.value })
                                                }
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSendingEmail}
                                            className="w-full bg-black dark:bg-white text-white dark:text-black py-3 font-bold uppercase tracking-widest hover:bg-gray-900 dark:hover:bg-gray-200 transition-colors disabled:opacity-50 mt-4"
                                        >
                                            {isSendingEmail ? "Sending..." : "Send Email"}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* --- RIGHT COLUMN: Details & Config --- */}
                    <div className="lg:col-span-5 flex flex-col h-full">
                        <div className="mb-4">
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">
                                {image.title}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {image.description}
                            </p>
                        </div>

                        {/* Mobile Description (Below image, above config) */}
                        <div className="lg:hidden mb-8">
                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
                                {image.description}
                            </p>
                        </div>

                        <div className="hidden lg:flex items-end gap-3 mb-8 border-gray-100 dark:border-zinc-800 ">
                            {finalProduct ? (
                                <div className="flex flex-col">
                                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                                        ${(finalProduct.total_price || (finalProduct as any).price || 0).toFixed(2)}
                                    </span>
                                    <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                                        In Stock • Ready to Ship
                                    </span>
                                </div>
                            ) : (
                                <span className="text-2xl font-bold text-gray-400 dark:text-zinc-600">
                                    Configure to see price
                                </span>
                            )}
                        </div>



                        {orderForm && finalProduct ? (
                            <div className="bg-gray-50 dark:bg-zinc-900 p-6 rounded-lg border dark:border-zinc-800">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-bold dark:text-white">Checkout</h2>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setOrderForm(false)}
                                        className="dark:text-white dark:hover:bg-zinc-800"
                                    >
                                        Back
                                    </Button>
                                </div>

                            </div>
                        ) : (
                            <div id="configuration-start" className="space-y-6 flex-grow">
                                <div className="space-y-4">

                                    {/* Product Type & Finerworks Selections */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {allTypes.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Select Print W/ Without Frame
                                                </Label>
                                                <select
                                                    value={selections.type}
                                                    onChange={(e) => handleDropdownChange("type", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>Select Print W/ Without Frame</option>
                                                    {allTypes.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {selections.type && allMedia.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Select Size
                                                </Label>
                                                <select
                                                    value={selections.media}
                                                    onChange={(e) => handleDropdownChange("media", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>Select Size</option>
                                                    {allMedia.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>

                                    {/* Secondary Selections */}
                                    {(allStyles.length > 0 || allCollections.length > 0) && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {selections.media && allStyles.length > 0 && (
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                        Style
                                                    </Label>
                                                    <select
                                                        value={selections.style}
                                                        onChange={(e) => handleDropdownChange("style", e.target.value)}
                                                        className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                    >
                                                        <option value="" disabled>Style</option>
                                                        {allStyles.map((o) => (
                                                            <option key={o} value={o}>{o}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                            {selections.style && allCollections.length > 0 && (
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                        Size / Collection
                                                    </Label>
                                                    <select
                                                        value={selections.collection}
                                                        onChange={(e) =>
                                                            handleDropdownChange("collection", e.target.value)
                                                        }
                                                        className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                    >
                                                        <option value="" disabled>Select Size</option>
                                                        {allCollections.map((o) => (
                                                            <option key={o} value={o}>{o}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <Separator />

                                    {/* Framing Options */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {allFrameSizes.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Frame Size
                                                </Label>
                                                <select
                                                    value={selections.frameSize}
                                                    onChange={(e) => handleDropdownChange("frameSize", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700  text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>Select Size</option>
                                                    {allFrameSizes.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {allFrames.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Frame
                                                </Label>
                                                <select
                                                    value={selections.frame}
                                                    onChange={(e) => handleDropdownChange("frame", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700  text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>Choose Frame</option>
                                                    {allFrames.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {allBaseMats.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Matting
                                                </Label>
                                                <select
                                                    value={selections.baseMat}
                                                    onChange={(e) => handleDropdownChange("baseMat", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700  text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>None</option>
                                                    {allBaseMats.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                        {allGlazings.length > 0 && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Glazing
                                                </Label>
                                                <select
                                                    value={selections.glazing}
                                                    onChange={(e) => handleDropdownChange("glazing", e.target.value)}
                                                    className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                                                >
                                                    <option value="" disabled>None</option>
                                                    {allGlazings.map((o) => (
                                                        <option key={o} value={o}>{o}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className=" space-y-6">

                                    {/* Quantity Selector - Hidden on Mobile, moved to sticky bar */}
                                    <div className="hidden lg:flex items-center gap-4 mb-4">
                                        <span className="text-sm font-bold uppercase text-gray-500 dark:text-gray-400">
                                            Quantity
                                        </span>
                                        <div className="flex items-center border border-gray-300 dark:border-zinc-700 h-11 w-32 bg-white dark:bg-zinc-800 ">
                                            <button
                                                onClick={handleDecrement}
                                                className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-r border-gray-200 dark:border-zinc-700"
                                                disabled={quantity <= 1}
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                min="1"
                                                value={quantity}
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value);
                                                    setQuantity(isNaN(val) || val < 1 ? 1 : val);
                                                }}
                                                className="flex-1 w-full text-center font-bold text-gray-900 dark:text-white focus:outline-none h-full bg-transparent appearance-none"
                                            />
                                            <button
                                                onClick={handleIncrement}
                                                className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-l border-gray-200 dark:border-zinc-700"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        className="hidden lg:flex w-full h-12 md:text-lg font-bold uppercase tracking-wide bg-black dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed items-center justify-center gap-2"
                                        disabled={!finalProduct}
                                        onClick={handleAddToCart}
                                    >
                                        {finalProduct
                                            ? `Add to Cart `
                                            : "Select Options"}
                                    </button>

                                    {!finalProduct && (
                                        <p className="text-center text-xs text-red-400 mt-2">
                                            Please finish selecting all options above
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2 mt-8 py-6 border-t border-gray-100 dark:border-zinc-800 text-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <Box className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                                        <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase">
                                            Fast Shipping
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-2">
                                        <ShieldCheck className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                                        <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase">
                                            Premium Quality
                                        </span>
                                    </div>
                                </div>

                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Bottom Bar for Mobile Only - Hides when Cart, Checkout or Instant Checkout is Open */}
            <div className={`lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-950 border-t border-gray-200 dark:border-zinc-800 p-4 z-[40] shadow-[0_-4px_15px_rgba(0,0,0,0.1)] transition-all duration-300 ${(isCartOpen || isCheckoutOpen || orderForm) ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 tracking-tighter">Selected Price</span>
                            <span className="text-xl font-black text-gray-900 dark:text-white">
                                {finalProduct ? `$${(finalProduct.total_price || (finalProduct as any).price || 0).toFixed(2)}` : "---"}
                            </span>
                        </div>

                        {/* Mobile Quantity Selector */}
                        <div className="flex items-center border border-gray-300 dark:border-zinc-700 h-10 w-28 bg-white dark:bg-zinc-800">
                            <button
                                onClick={handleDecrement}
                                className="px-2 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-r border-gray-200 dark:border-zinc-700"
                                disabled={quantity <= 1}
                            >
                                -
                            </button>
                            <span className="flex-1 text-center font-bold text-gray-900 dark:text-white text-sm">
                                {quantity}
                            </span>
                            <button
                                onClick={handleIncrement}
                                className="px-2 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-l border-gray-200 dark:border-zinc-700"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={finalProduct ? handleAddToCart : () => {
                            const el = document.getElementById('configuration-start');
                            el?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`w-full h-12 ${finalProduct ? 'bg-black dark:bg-white text-white dark:text-black' : 'bg-gray-200 dark:bg-zinc-800 text-gray-400'} font-bold uppercase tracking-widest text-xs transition-all active:scale-95`}
                    >
                        {finalProduct ? "Add to Cart" : "Configure"}
                    </button>
                </div>
            </div>
        </div>
    );
}
