'use client';

import { ShoppingCart } from 'lucide-react';
import { useAppSelector } from '@/lib/redux/hooks';
import { useCartSidebar } from '@/hooks/use-cart-sidebar';

export default function CartButton() {
  const cart = useAppSelector((state) => state.cart.items);
  const totalItems = cart.reduce((t, i) => t + i.quantity, 0);
  const { openSidebar } = useCartSidebar();

  return (
    <button
      onClick={openSidebar}
      className={`relative flex flex-col items-center justify-center gap-[2px] transition hover:text-black dark:hover:text-white group group-hover:text-black dark:group-hover:text-white`}
    >
      <div className="relative">
        <ShoppingCart strokeWidth={1.5} className="w-[22px] h-[22px]" />
        {totalItems > 0 && (
          <span className="absolute -top-1.5 -right-2.5 bg-black dark:bg-white text-white dark:text-black text-[9px] min-w-[14px] px-0.5 h-[14px] rounded-none flex items-center justify-center font-bold">
            {totalItems}
          </span>
        )}
      </div>
      <span className="hidden md:block text-[11px] font-medium capitalize text-[#2d323c] dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">Bag</span>
    </button>
  );
}