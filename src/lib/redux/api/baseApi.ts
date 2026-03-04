import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { RootState } from '../store';
import { logoutUser } from '../slices/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const result = await baseQuery(args, api, extraOptions);
  
  if (result.error && result.error.status === 401) {
    // Clear user session from Redux
    api.dispatch(logoutUser());

    // Only redirect to login forcefully if the user is on a protected route.
    // Otherwise, just let them browse the public page as a logged-out user.
    if (typeof window !== 'undefined') {
      const protectedRoutes = ['/dashboard', '/profile', '/checkout', '/orders'];
      const currentPath = window.location.pathname;
      
      const isProtectedRoute = protectedRoutes.some(route => currentPath.startsWith(route));
      if (isProtectedRoute) {
        window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
      }
    }
  }
  
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Products', 'Orders', 'Blog', 'ArtsyProduct', 'Wishlist', 'Settings'],
  endpoints: () => ({}),
});
