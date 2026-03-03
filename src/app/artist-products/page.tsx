"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useGetAllArtsyProductsQuery } from "@/lib/redux/api/artsyProductApi";
import { TbFidgetSpinner } from "react-icons/tb";
import { ShoppingCart, Search, Heart, X, Minus, Plus, Facebook, Twitter, Linkedin, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  useAddToWishlistMutation,
  useCheckInWishlistQuery,
  useRemoveFromWishlistMutation,
  useGetWishlistQuery,
} from "@/lib/redux/api/wishlistApi";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { toast } from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { WishlistLoginModal } from "@/components/shared/WishlistLoginModal";

// --- Colors changed to Black/White ---
const THEME_GREEN = "bg-zinc-900 dark:bg-zinc-50"; // Black for buttons/badges (inverted in dark)
const TEXT_GREEN = "text-zinc-900 dark:text-zinc-50";
const HOVER_GREEN = "hover:bg-zinc-800 dark:hover:bg-zinc-200";

// --- Custom Grid Icons ---
const Grid2x2Icon = ({ active }: { active: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className={`cursor-pointer transition-colors ${active ? "text-zinc-900" : "text-zinc-300 hover:text-zinc-500"}`}>
    <rect x="2" y="2" width="7" height="7" fill="currentColor" />
    <rect x="11" y="2" width="7" height="7" fill="currentColor" />
    <rect x="2" y="11" width="7" height="7" fill="currentColor" />
    <rect x="11" y="11" width="7" height="7" fill="currentColor" />
  </svg>
);

const Grid3x3Icon = ({ active }: { active: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className={`cursor-pointer transition-colors ${active ? "text-zinc-900" : "text-zinc-300 hover:text-zinc-500"}`}>
    <rect x="2" y="2" width="4" height="4" fill="currentColor" />
    <rect x="8" y="2" width="4" height="4" fill="currentColor" />
    <rect x="14" y="2" width="4" height="4" fill="currentColor" />
    <rect x="2" y="8" width="4" height="4" fill="currentColor" />
    <rect x="8" y="8" width="4" height="4" fill="currentColor" />
    <rect x="14" y="8" width="4" height="4" fill="currentColor" />
    <rect x="2" y="14" width="4" height="4" fill="currentColor" />
    <rect x="8" y="14" width="4" height="4" fill="currentColor" />
    <rect x="14" y="14" width="4" height="4" fill="currentColor" />
  </svg>
);

const Grid4x4Icon = ({ active }: { active: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" className={`cursor-pointer transition-colors ${active ? "text-zinc-900" : "text-zinc-300 hover:text-zinc-500"}`}>
    <rect x="1" y="1" width="3.5" height="3.5" fill="currentColor" />
    <rect x="6.5" y="1" width="3.5" height="3.5" fill="currentColor" />
    <rect x="12" y="1" width="3.5" height="3.5" fill="currentColor" />
    <rect x="17.5" y="1" width="3.5" height="3.5" fill="currentColor" />

    <rect x="1" y="6.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="6.5" y="6.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="12" y="6.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="17.5" y="6.5" width="3.5" height="3.5" fill="currentColor" />

    <rect x="1" y="12" width="3.5" height="3.5" fill="currentColor" />
    <rect x="6.5" y="12" width="3.5" height="3.5" fill="currentColor" />
    <rect x="12" y="12" width="3.5" height="3.5" fill="currentColor" />
    <rect x="17.5" y="12" width="3.5" height="3.5" fill="currentColor" />

    <rect x="1" y="17.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="6.5" y="17.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="12" y="17.5" width="3.5" height="3.5" fill="currentColor" />
    <rect x="17.5" y="17.5" width="3.5" height="3.5" fill="currentColor" />
  </svg>
);


// --- Quick View Modal ---
interface QuickViewModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: any, quantity: number) => void;
}

const QuickViewModal = ({ product, isOpen, onClose, onAddToCart }: QuickViewModalProps) => {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  // Dynamic Discount Logic
  const originalPrice = product.price || product.sellingPrice;
  const hasDiscount = originalPrice > product.sellingPrice;
  const discountPercentage = hasDiscount
    ? Math.round(((originalPrice - product.sellingPrice) / originalPrice) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[95vw] p-0 overflow-hidden bg-white dark:bg-zinc-900 shadow-2xl border-none">

        <div className="relative grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh] overflow-y-auto md:overflow-visible">
          <DialogClose className="absolute right-4 top-4 z-50 p-2 text-zinc-500 hover:text-black transition-colors bg-white/50 md:bg-transparent cursor-pointer">
            <X className="w-5 h-5" />
          </DialogClose>

          {/* Left: Image */}
          <div className="relative bg-white dark:bg-zinc-800 flex items-center justify-center p-8 border-r border-zinc-100 dark:border-zinc-700 min-h-[300px]">
            {hasDiscount && (
              <div className={`absolute top-6 left-6 ${THEME_GREEN} text-white dark:text-black text-xs font-bold px-3 py-1.5 z-10`}>
                -{discountPercentage}%
              </div>
            )}
            {product.image ? (
              <img
                src={product.image}
                alt={product.title}
                className="max-h-[50vh] w-auto object-contain drop-shadow-md"
              />
            ) : (
              <div className="text-zinc-300 font-sans text-xl">No Image</div>
            )}
          </div>

          {/* Right: Details */}
          <div className="flex flex-col p-8 lg:p-10 gap-6">
            <div>
              {/* Replaced h2 with DialogTitle for accessibility */}
              <DialogTitle className="text-2xl md:text-3xl font-medium text-zinc-900 dark:text-white mb-3 leading-tight">
                {product.title}
              </DialogTitle>
              <div className="flex items-center gap-4 mb-2">
                {hasDiscount && (
                  <span className="text-zinc-400 dark:text-zinc-500 line-through text-lg">${originalPrice}</span>
                )}
                <span className={`${TEXT_GREEN} text-2xl font-bold`}>${product.sellingPrice}</span>
              </div>
              <div className="text-sm text-zinc-500 font-medium">
                {typeof product.category === "object" ? product.category?.name : product.category}
              </div>
            </div>

            {/* Wrapped description in DialogDescription */}
            <DialogDescription className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-b border-zinc-100 dark:border-zinc-700 pb-6">
              {product.description || "No description available."}
            </DialogDescription>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                {/* Quantity */}
                <div className="flex items-center border border-zinc-300 dark:border-zinc-600">
                  <button onClick={handleDecrement} className="px-3 py-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-600">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-zinc-800 dark:text-white">{quantity}</span>
                  <button onClick={handleIncrement} className="px-3 py-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-300 border-l border-zinc-200 dark:border-zinc-600">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Buttons */}
                <Button
                  onClick={() => {
                    onClose();
                  }}
                  className={`${THEME_GREEN} ${HOVER_GREEN} text-white dark:text-black h-11 px-8 text-xs font-bold uppercase tracking-wider flex-1`}
                >
                  Add to Cart
                </Button>
                <Button
                  className={`${THEME_GREEN} ${HOVER_GREEN} text-white dark:text-black h-11 px-8 text-xs font-bold uppercase tracking-wider flex-1`}
                  onClick={() => toast.success("Proceeding to checkout...")} // Mock checkout
                >
                  Buy Now
                </Button>
              </div>

              <div className="space-y-3 pt-2 text-sm text-zinc-500">
                <div className="flex gap-2">
                  <span className="font-bold text-zinc-800 dark:text-white">Category:</span>
                  <span className="text-zinc-600 dark:text-zinc-400">{typeof product.category === "object" ? product.category?.name : product.category}</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="font-bold text-zinc-800 dark:text-white">Share:</span>
                  <div className="flex gap-3 text-zinc-400 dark:text-zinc-500 ml-1">
                    <Facebook className="w-4 h-4 hover:text-[#1877F2] cursor-pointer transition-colors" />
                    <Twitter className="w-4 h-4 hover:text-[#1DA1F2] cursor-pointer transition-colors" />
                    <Linkedin className="w-4 h-4 hover:text-[#0A66C2] cursor-pointer transition-colors" />
                    <Share2 className="w-4 h-4 hover:text-zinc-800 dark:hover:text-white cursor-pointer transition-colors" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};


export default function ArtsyProductsPage() {
  const { data: productsData, isLoading, isError, error } = useGetAllArtsyProductsQuery({});
  const dispatch = useAppDispatch();
  const { openSidebar } = useCartSidebar();

  // -- View State: 2, 3, or 4 columns --
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(4);

  // -- Filter & Pagination States --
  const [activeCategory, setActiveCategory] = useState("All");
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);

  // -- Quick View State --
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const products = useMemo(() => productsData?.data || [], [productsData]);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(
      products.map((p: any) =>
        typeof p.category === "object" ? p.category?.name : p.category
      )
    );
    return ["All", ...Array.from(cats)].filter(Boolean) as string[];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product: any) => {
      const categoryName =
        typeof product.category === "object" ? product.category?.name : product.category;
      return activeCategory === "All" || categoryName === activeCategory;
    });
  }, [products, activeCategory]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAddToCart = (product: any, qty: number = 1) => {
    const cartItem = {
      _id: product._id,
      productTitle: product.title,
      name: product.title,
      price: product.sellingPrice,
      image: product.image,
      category: typeof product.category === "object" ? product.category?.name : product.category,
      description: product.description,
      productType: "artsy",
      sku: product.sku,
      quantity: qty,
    };
    dispatch(addToCart(cartItem));
    toast.success("Added to cart");
    openSidebar();
  };

  const handleQuickView = (e: React.MouseEvent, product: any) => {
    e.preventDefault(); // Stop Link navigation
    e.stopPropagation();
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  // --- Wishlist Logic ---
  const { user } = useAppSelector((state) => state.auth);
  const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);

  const handleWishlistToggle = async (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setIsWishlistModalOpen(true);
      return;
    }

    const wishlistItem = wishlistData?.data?.find(
      (item: any) => String(item.productId) === String(product._id)
    );

    try {
      if (wishlistItem) {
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
      // Intentionally suppressed error toast
    }
  };

  const handleAddToCartClick = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    handleAddToCart(product);
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-black">
        <TbFidgetSpinner className="h-10 w-10 animate-spin text-zinc-300 dark:text-zinc-700" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center px-4 bg-white dark:bg-black">
        <p className="text-red-500">Unable to load products. Please try again.</p>
      </div>
    );
  }

  // Helper to determine grid class
  const getGridClass = () => {
    switch (gridCols) {
      case 2: return "grid-cols-2";
      case 3: return "grid-cols-2 lg:grid-cols-3";
      case 4: return "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
      default: return "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans py-10 transition-colors">

      <WishlistLoginModal
        isOpen={isWishlistModalOpen}
        onClose={() => setIsWishlistModalOpen(false)}
      />

      <QuickViewModal
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        product={quickViewProduct}
        onAddToCart={handleAddToCart}
      />

      {/* Header / Breadcrumb Area */}
      <div className="container mx-auto px-4 lg:px-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
          {/* Breadcrumb / Title */}
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-bold">Artist Products</span>
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-6 text-sm flex-wrap">
            <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 ">
              <span className="text-zinc-800 dark:text-zinc-200 font-medium">Show :</span>
              {[9, 12, 18, 24].map(n => (
                <button
                  key={n}
                  onClick={() => {
                    setItemsPerPage(n);
                    setCurrentPage(1); // Reset to first page
                  }}
                  className={`hover:text-black dark:hover:text-white transition-colors ${itemsPerPage === n ? "text-zinc-900 dark:text-white font-bold border-b border-zinc-900 dark:border-white leading-none" : "text-zinc-400"}`}
                >
                  {n}
                </button>
              ))}
            </div>

            {/* Dynamic Grid Controls */}
            <div className="flex items-center gap-2 text-zinc-400 border-l border-zinc-200 dark:border-zinc-800 pl-6 h-8">
              <div onClick={() => setGridCols(2)} title="2 Columns" className="h-full flex items-center">
                <Grid2x2Icon active={gridCols === 2} />
              </div>
              <div onClick={() => setGridCols(3)} title="3 Columns" className="h-full flex items-center">
                <Grid3x3Icon active={gridCols === 3} />
              </div>
              <div onClick={() => setGridCols(4)} title="4 Columns" className="h-full flex items-center">
                <Grid4x4Icon active={gridCols === 4} />
              </div>
            </div>

            {/* Simple Dropdown Stub */}
            <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-6">
              <select className="appearance-none bg-transparent py-1 pr-8 text-zinc-800 dark:text-zinc-200 font-bold focus:outline-none cursor-pointer text-right">
                <option>Random Products</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Categories Tabs */}
        {categories.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setCurrentPage(1); // Reset
                }}
                className={`px-5 py-2  text-sm font-medium transition-all ${activeCategory === cat
                  ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black shadow-md border border-zinc-900 dark:border-zinc-100"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="container mx-auto px-4 lg:px-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-32 text-zinc-400 italic">No products found for this category.</div>
        ) : (
          <div className={`grid gap-3 sm:gap-6 lg:gap-8 ${getGridClass()}`}>
            {paginatedProducts.map((product: any) => {
              // Dynamic Discount Calculation
              const originalPrice = product.price || product.sellingPrice;
              const hasDiscount = originalPrice > product.sellingPrice;
              const discountPercentage = hasDiscount
                ? Math.round(((originalPrice - product.sellingPrice) / originalPrice) * 100)
                : 0;

              return (
                <div key={product._id} className="group relative border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-all duration-300 h-full flex flex-col hover:border-zinc-200 dark:hover:border-zinc-700 ">

                  {/* Discount Badge */}
                  {hasDiscount && (
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 bg-[#ff3b6a] text-white text-[10px] sm:text-xs font-bold px-2 py-1 rounded-sm shadow-sm">
                      -{discountPercentage}%
                    </div>
                  )}

                  {/* Image Area */}
                  <div className="relative h-[200px] sm:h-[280px] w-full bg-zinc-50 dark:bg-zinc-800/50">
                    <Link href={`/artist-products/${product._id}`} className="block w-full h-full p-6 overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-300 dark:text-zinc-600 italic">No Image</div>
                      )}
                    </Link>

                    {/* Wishlist Button (Bottom Right over Image) */}
                    <button
                      onClick={(e) => handleWishlistToggle(e, product)}
                      className={`hover:text-[#ff3b6a]  absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-30 w-9 h-9 md:w-10 md:h-10 bg-white dark:bg-zinc-800 shadow-md rounded-full flex items-center justify-center transition-colors hover:scale-105 ${wishlistData?.data?.some((item: any) => String(item.productId) === String(product._id)) ? 'text-[#ff3b6a]' : 'text-zinc-500'}`}
                      title="Wishlist"
                    >
                      <Heart
                        className={`w-[20px] h-[20px]  ${wishlistData?.data?.some((item: any) => String(item.productId) === String(product._id)) ? 'fill-current' : ''}`}
                      />
                    </button>

                    {/* Quick View Button for Desktop */}
                    <button
                      onClick={(e) => handleQuickView(e, product)}
                      className="absolute top-3 right-3 z-30 w-9 h-9 md:w-10 md:h-10 bg-white/50 backdrop-blur-sm shadow-md rounded-full flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 hidden sm:flex text-zinc-600 hover:text-black"
                      title="Quick View"
                    >
                      <Search className="w-[18px] h-[18px]" />
                    </button>
                  </div>

                  {/* Content Area */}
                  <div className="p-3 sm:p-5 text-left flex-1 flex flex-col relative pb-4 sm:pb-6">
                    <h3 className="text-[12px] sm:text-[15px] font-medium text-zinc-800 dark:text-zinc-200 mb-1 lg:mb-1.5 line-clamp-2 leading-snug pr-8 sm:pr-12 group-hover:text-[#1f4d25] dark:group-hover:text-green-400 transition-colors">
                      <Link href={`/artsy-products/${product._id}`}>
                        {product.title}
                      </Link>
                    </h3>

                    {/* Added small Save text matching design if has discount */}
                    {hasDiscount && (
                      <div className="flex bg-[#1ba458] text-white text-[9px] sm:text-[10px] w-fit px-1.5 py-0.5 rounded-sm font-semibold mb-2 items-center gap-1">
                        <span>Save</span>
                        <span>${(originalPrice - product.sellingPrice).toFixed(0)}</span>
                      </div>
                    )}

                    <p className="text-[10px] sm:text-xs text-zinc-400 mb-4 sm:mb-6 uppercase tracking-wide truncate pr-12">
                      {typeof product.category === "object" ? product.category?.name : product.category || "Art Material"}
                    </p>

                    <div className="flex items-center gap-2 mt-auto">
                      <span className={`${TEXT_GREEN} font-bold text-sm sm:text-xl`}>${product.sellingPrice}</span>
                      {hasDiscount && (
                        <span className="text-[10px] sm:text-[13px] text-zinc-400 dark:text-zinc-500 line-through font-light">${originalPrice}</span>
                      )}
                    </div>

                    {/* Dark Cart Button (Bottom Right) */}
                    <button
                      onClick={(e) => handleAddToCartClick(e, product)}
                      className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-9 h-9 md:w-12 md:h-12 bg-[#222222] hover:bg-black text-white rounded-full flex items-center justify-center transition-transform hover:scale-105 focus:scale-95 shadow-lg"
                      title="Add to Cart"
                    >
                      <ShoppingCart className="w-4 h-4 md:w-[22px] md:h-[22px]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-16 mb-8">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-10 h-10 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-900 dark:hover:bg-zinc-100 hover:text-white dark:hover:text-black hover:border-zinc-900 dark:hover:border-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => handlePageChange(idx + 1)}
                className={`w-10 h-10 flex items-center justify-center border text-sm font-bold transition-all  ${currentPage === idx + 1
                  ? "bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-white dark:text-black"
                  : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-900 dark:hover:border-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
              >
                {idx + 1}
              </button>
            ))}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-10 h-10 flex items-center justify-center border border-zinc-200  text-zinc-500 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
