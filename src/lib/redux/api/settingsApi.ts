import { baseApi } from './baseApi';

export interface ISettings {
  _id: string;
  enableHomepagePopup: boolean;
  popupTitle: string;
  popupDescription: string;
  popupDelay: number;
  popupImage: string;
  logo: string;
  siteName: string;
  footerDescription: string;
  sliderImages: string[];
  // ... other fields as needed
}

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<{ success: boolean; data: ISettings }, void>({
      query: () => ({
        url: '/settings',
        method: 'GET',
      }),
      providesTags: ['Settings'] as any,
    }),
    getSliderImages: builder.query<{ success: boolean; data: { sliderImages: string[] } }, void>({
      query: () => ({
        url: '/settings/slider-images',
        method: 'GET',
      }),
      providesTags: ['Settings'] as any,
    }),
  }),
  overrideExisting: false,
});

export const { useGetSettingsQuery, useGetSliderImagesQuery } = settingsApi;
