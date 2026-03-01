// components/NavbarClient.tsx
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { toggleTheme } from "@/lib/redux/slices/themeSlice";
import { logoutUser } from "@/lib/redux/slices/authSlice";
import { useLogoutUserMutation } from "@/lib/redux/api/authApi";
import { useGetWishlistQuery } from "@/lib/redux/api/wishlistApi";

import { Moon, Sun, Heart, User } from "lucide-react";

// Icons & Components
import CartButton from "@/components/cart/CartButton";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

// Dynamic imports
import MobileMenu from "@/components/layout/MobileMenu";

const borderColor = "border-gray-200 dark:border-gray-800";
const iconColor = "text-gray-600 dark:text-gray-300";

const NavbarClient = () => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.theme.mode);
  const user = useAppSelector((state) => state.auth.user);
  const currentPath = usePathname();
  const [logoutApi] = useLogoutUserMutation();
  const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });

  const handleLogout = async () => {
    try {
      if (user?._id) await logoutApi(user._id).unwrap();
    } catch (e) {
      console.error("Logout failed", e);
    } finally {
      dispatch(logoutUser());
      window.location.href = "/";
    }
  };

  // Helper: Check if path is active
  const isActive = (href: string) => {
    if (currentPath === href) return true;
    if (href === "/") return currentPath === "/";
    return false;
  };

  // 1. Define Shop Art sub-routes to check for active state
  const shopArtRoutes = [
    "/contemporary",
    "/abstract-designs",
    "/custom-portrait",
  ];

  // 2. Check if we are currently inside any Shop Art route
  const isShopArtActive = shopArtRoutes.some((route) =>
    currentPath.startsWith(route),
  );

  const menuItems = [
    { label: "GALLERY", href: "/gallery" },
    { label: "Merch", href: "/merch" },
    { label: "ARTIST PRODUCTS", href: "/artsy-products" },
    { label: "ABOUT", href: "/about" },
    { label: "CONTACT", href: "/contact" },
    { label: "FAQ", href: "/faq" },
  ];

  return (
    <div
      className={`sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b ${borderColor} shadow-sm`}
    >
      <div className="container mx-auto py-2 md:px-4 px-2 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="hidden lg:flex">
          <Image
            src="/hansyeaggy-logo.png"
            alt="Hans Yeaggy"
            width={140}
            height={140}
            className="object-contain dark:invert"
          />
        </Link>

        {/* Mobile Menu */}
        <MobileMenu />

        {/* Desktop Menu */}
        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList className="space-x-3 xl:space-x-8">

            <NavigationMenuItem>
              <NavigationMenuTrigger
                className={`text-[15px] font-normal italic bg-transparent data-[state=open]:bg-transparent hover:bg-transparent focus:bg-transparent whitespace-nowrap
                  ${isShopArtActive
                    ? "text-black dark:text-white font-bold underline decoration-2 decoration-black dark:decoration-white"
                    : "text-gray-800 dark:text-gray-200"
                  }
                `}
              >
                PAINTINGS
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid gap-3 p-6 w-96 bg-white dark:bg-gray-950 border shadow-xl">
                  {shopArtRoutes.map((route, index) => {
                    // Mapping titles manually since array above is just strings
                    const titles = ["Contemporary", "Abstract & Designs", "Custom Portraits"];
                    return (
                      <li key={route}>
                        <Link href={route} legacyBehavior passHref>
                          <NavigationMenuLink
                            className={`block select-none space-y-1 p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground rounded-none
                              ${currentPath === route ? "bg-accent/50" : ""}
                            `}
                          >
                            <div className="text-[15px] italic leading-none">
                              {titles[index]}
                            </div>
                          </NavigationMenuLink>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>

            {/* Other Menu Items */}
            {menuItems.map((item) => {
              const active = isActive(item.href);
              return (
                <NavigationMenuItem key={item.label}>
                  <Link href={item.href} legacyBehavior passHref>
                    <span
                      className={`text-[15px] italic cursor-pointer transition whitespace-nowrap
                        ${active
                          ? "text-black dark:text-white font-bold underline decoration-2 decoration-black dark:decoration-white"
                          : "text-gray-800 dark:text-gray-200 hover:text-primary dark:hover:text-primary"
                        }
                      `}
                    >
                      {item.label}
                    </span>
                  </Link>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Right Icons */}
        <div className="flex items-center gap-4 md:gap-5 xl:gap-7 text-gray-700 dark:text-gray-300 h-full">
          {/* Theme Toggle */}
          <button
            onClick={() => dispatch(toggleTheme())}
            className={`flex flex-col items-center justify-center gap-[2px] transition hover:text-black dark:hover:text-white`}
          >
            {theme === "light" ? (
              <Moon strokeWidth={1.5} className="w-[24px] h-[24px]" />
            ) : (
              <Sun strokeWidth={1.5} className="w-[24px] h-[24px]" />
            )}
            <span className="hidden xl:block text-[11px] font-medium capitalize">Theme</span>
          </button>
          {/* Favorites */}
          <Link href="/dashboard?tab=wishlist" legacyBehavior passHref>
            <button
              className={`relative flex flex-col items-center justify-center gap-[2px] transition hover:text-black dark:hover:text-white group group-hover:text-black dark:group-hover:text-white`}
            >
              <div className="relative">
                <Heart strokeWidth={1.5} className="w-[24px] h-[24px]" />
                {(Array.isArray(wishlistData?.data) && wishlistData.data.length > 0) ? (
                  <span className="absolute -top-1.5 -right-2.5 bg-black dark:bg-white text-white dark:text-black text-[9px] min-w-[14px] px-0.5 h-[14px] rounded-none flex items-center justify-center font-bold">
                    {wishlistData.data.length}
                  </span>
                ) : null}
              </div>
              <span className="hidden xl:block text-[11px] font-medium capitalize text-[#2d323c] dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">Wishlist</span>
            </button>
          </Link>

          {/* Cart */}
          <CartButton />
          {/* Profile */}
          <div className="relative group flex items-center h-full">
            <button
              className={`transition hover:text-black dark:hover:text-white flex flex-col items-center justify-center gap-[2px] py-1 h-full`}
            >
              {user ? (
                <div className="w-[24px] h-[24px] rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-[10px] border border-gray-200 dark:border-gray-800 shadow-sm animate-in fade-in zoom-in duration-300">
                  {user.firstName?.charAt(0).toUpperCase()}
                  {user.lastName?.charAt(0).toUpperCase()}
                </div>
              ) : (
                <User strokeWidth={1.5} className="w-[24px] h-[24px]" />
              )}
              <span className="hidden xl:block text-[11px] font-medium capitalize text-[#2d323c] dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">Profile</span>
            </button>
            <div className="absolute right-0 top-[100%] pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-48 shadow-lg z-50">
              <div className={`border ${borderColor} bg-white dark:bg-black p-2 block`}>
                {user ? (
                  <>
                    <div className="font-bold opacity-50 px-2 py-1.5 text-sm">
                      Hello, {user.firstName || "User"}
                    </div>
                    {user.role === 'customer' && (
                      <Link href="/dashboard" className="w-full cursor-pointer px-2 py-1.5 text-sm text-gray-800 dark:text-gray-200 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 block transition-colors">
                        Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="w-full text-left cursor-pointer text-red-500 hover:text-red-600 px-2 py-1.5 text-sm hover:bg-red-50 dark:hover:bg-red-900/10 block  transition-colors">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="w-full cursor-pointer px-2 py-1.5 text-sm text-gray-800 dark:text-gray-200 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 block  transition-colors">
                      Login
                    </Link>
                    <Link href="/register" className="w-full cursor-pointer px-2 py-1.5 text-sm text-gray-800 dark:text-gray-200 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 block  transition-colors">
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NavbarClient;
