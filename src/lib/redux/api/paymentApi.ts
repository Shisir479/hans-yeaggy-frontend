import { baseApi } from "./baseApi";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Order Management
    createOrder: build.mutation({
      query: (data) => ({
        url: "/payment/orders",
        method: "POST",
        // Hybrid Payload: 'body' for Zod validation, root props for Service extraction
        body: { body: data, ...data }, 
      }),
    }),
    getUserOrders: build.query({
      query: () => ({
        url: "/payment/orders/user",
        method: "GET",
      }),
    }),
    getOrderById: build.query({
      query: (orderId) => ({
        url: "/payment/orders/" + orderId,
        method: "GET",
      }),
    }),
    getMyOrders: build.query({
      query: (params) => ({
        url: "/payment/my-orders",
        method: "GET",
        params,
      }),
    }),
    getMyOrderById: build.query({
      query: (orderId) => ({
        url: "/payment/my-orders/" + orderId,
        method: "GET",
      }),
    }),
    
    // Payment Processing
    createStripePayment: build.mutation({
      query: (data) => ({
        url: "/payment/payments/stripe",
        method: "POST",
        body: { body: data, ...data },
      }),
    }),
    createPayPalOrder: build.mutation({
      query: (data) => ({
        url: "/payment/payments/paypal",
        method: "POST",
        body: { body: data, ...data },
      }),
    }),
    calculateShipping: build.mutation({
      query: (data) => ({
        url: "/payment/orders/calculate-shipping",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetUserOrdersQuery,
  useGetMyOrdersQuery,
  useGetMyOrderByIdQuery,
  useGetOrderByIdQuery,
  useCreateStripePaymentMutation,
  useCreatePayPalOrderMutation,
  useCalculateShippingMutation,
} = paymentApi;
