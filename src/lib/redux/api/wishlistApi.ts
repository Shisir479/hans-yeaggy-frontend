import { baseApi } from "./baseApi";

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query({
      query: () => "/wishlist",
      providesTags: ["Wishlist"],
    }),
// ✅ Fixed
addToWishlist: builder.mutation({
  query: (data) => ({
    url: "/wishlist",
    method: "POST",
    body: { body: data, ...data },
    headers: {
      "Content-Type": "application/json",
    },
  }),
  invalidatesTags: ["Wishlist"],
}),
    removeFromWishlist: builder.mutation({
      query: (id) => ({
        url: `/wishlist/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),
    clearWishlist: builder.mutation({
      query: () => ({
        url: "/wishlist/clear",
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),
    checkInWishlist: builder.query({
      query: (productId) => `/wishlist/check/${productId}`,
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useClearWishlistMutation,
  useCheckInWishlistQuery,
} = wishlistApi;
