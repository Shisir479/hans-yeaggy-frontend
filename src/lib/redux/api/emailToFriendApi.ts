import { baseApi } from "./baseApi";

export const emailToFriendApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendEmailToFriend: build.mutation({
      query: (data) => ({
        url: "/email-to-friend/send",
        method: "POST",
        body: { body: data, ...data },
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),
  }),
});

export const { useSendEmailToFriendMutation } = emailToFriendApi;
