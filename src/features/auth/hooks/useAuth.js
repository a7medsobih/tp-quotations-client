import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api, { clearAccessToken, saveAccessToken } from "@/services/api";

const authKey = ["auth", "me"];

export function useCurrentUser(options = {}) {
  return useQuery({
    queryKey: authKey,
    queryFn: async () => (await api.get("/auth/me")).data.data.user,
    retry: false,
    ...options,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials) => (await api.post("/auth/login", credentials)).data.data,
    onSuccess: ({ user, token }) => {
      saveAccessToken(token);
      queryClient.setQueryData(authKey, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSettled: () => {
      clearAccessToken();
      queryClient.setQueryData(authKey, null);
    },
  });
}

