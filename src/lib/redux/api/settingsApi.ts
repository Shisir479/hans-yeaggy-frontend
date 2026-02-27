import { baseApi } from './baseApi';

export interface IContactAndSocial {
  address?: string;
  email?: string;
  phone?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  whatsappLink?: string;
}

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
  contactAndSocial?: IContactAndSocial;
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
    getContactAndSocial: builder.query<{ success: boolean; data: { contactAndSocial: IContactAndSocial } }, void>({
      query: () => ({
        url: '/settings/contact-and-social',
        method: 'GET',
      }),
      providesTags: ['Settings'] as any,
    }),
  }),
  overrideExisting: false,
});

export const { useGetSettingsQuery, useGetSliderImagesQuery, useGetContactAndSocialQuery } = settingsApi;
