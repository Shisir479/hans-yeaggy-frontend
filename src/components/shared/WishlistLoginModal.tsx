"use client";

import React from "react";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogClose,
    DialogTitle,
} from "@/components/ui/dialog";

interface WishlistLoginModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const WishlistLoginModal = ({ isOpen, onClose }: WishlistLoginModalProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-[400px] w-[95vw] p-0 overflow-hidden bg-white dark:bg-zinc-950 shadow-2xl border-none [&>button]:hidden sm:rounded-none">

                {/* Top Header Bar */}
                <div className="bg-[#1e232b] dark:bg-zinc-900 flex items-center justify-between px-6 py-4 relative">
                    <DialogTitle className="text-white text-base font-semibold text-center w-full">Save to Wishlist</DialogTitle>
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content Body */}
                <div className="flex flex-col items-center px-8 py-8 text-center gap-6 bg-white dark:bg-zinc-950">

                    {/* Heart Icon Circle */}
                    <div className="w-20 h-20 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center border border-zinc-100 dark:border-zinc-800">
                        <Heart className="w-9 h-9 fill-[#fb3466] text-[#fb3466]" />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Login to Save Your Favorites</h3>
                        <p className="text-sm text-zinc-500 max-w-[280px] mx-auto leading-relaxed">
                            Create a wishlist to save items you love and access them anytime.
                        </p>
                    </div>

                    {/* Login Button */}
                    <Link
                        href="/login"
                        className="w-full bg-[#1e232b] text-white py-3.5 text-[15px] font-semibold hover:bg-black transition-colors "
                        onClick={onClose}
                    >
                        Login Now
                    </Link>
                </div>

                {/* Footer Area with Red Text */}
                <div className="bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 py-4 text-center px-4">
                    <p className="text-sm text-zinc-500 font-medium">
                        New here?{" "}
                        <Link
                            href="/register"
                            className="text-[#fb3466] hover:text-[#d7214e] transition-colors"
                            onClick={onClose}
                        >
                            Create an account
                        </Link>
                    </p>
                </div>

            </DialogContent>
        </Dialog>
    );
};
