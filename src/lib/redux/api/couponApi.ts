import { baseApi } from './baseApi';

export interface TCoupon {
  _id: string;
  image?: string;
  code: string;
  description?: string;
  type: "fixed" | "percentage" | "free-shipping";
  discountAmount: number;
  minimumPurchaseAmount: number;
  isVerifiedCustomer?: boolean;
  isApproved?: boolean;
  activeDate?: string;
  expireDate: string;
}

export const couponApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCoupons: builder.query<{ success: boolean; data: TCoupon[] }, void>({
      query: () => ({
        url: '/coupon',
        method: 'GET',
      }),
      providesTags: ['Settings'] as any,
    }),
    getSingleCoupon: builder.query<{ success: boolean; data: TCoupon }, string>({
      query: (id) => ({
        url: `/coupon/${id}`,
        method: 'GET',
      }),
    }),
  }),
});

export const { useGetAllCouponsQuery, useGetSingleCouponQuery } = couponApi;
