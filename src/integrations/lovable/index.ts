// Stub — lovable auth replaced with direct Supabase OAuth in login.tsx
export const lovable = {
  auth: {
    signInWithOAuth: async () => ({ error: new Error("Use supabase.auth directly") }),
  },
};
