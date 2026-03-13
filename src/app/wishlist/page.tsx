import { Metadata } from 'next';
import Wishlist from '@/components/cart/Wishlist';

export const metadata: Metadata = {
  title: 'Wishlist - Hans Yaeggy Fine Arts',
  description: 'View your saved items',
};

export default function WishlistPage() {
  return <Wishlist />;
}
