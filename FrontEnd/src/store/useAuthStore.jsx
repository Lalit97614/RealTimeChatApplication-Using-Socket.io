import toast from "react-hot-toast";
import { create } from "zustand";
import { axiosInstance } from "../lib/axios";

const useAuthStore = create((set) => ({
  authUser: null,
  isCheckingAuth: true,
  isSigningUp: false,
  isLoggingIn: false,
  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check", { timeout: 10000 });
      set({ authUser: res.data });
    } catch {
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },
  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      await axiosInstance.post("/auth/signup", data);
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data });
      toast.success("Account created successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create account. Please try again.");
    } finally {
      set({ isSigningUp: false });
    }
  },
  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      await axiosInstance.post("/auth/login", data);
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data });
      toast.success("Logged in successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not log in. Please try again.");
    } finally {
      set({ isLoggingIn: false });
    }
  },
  updateProfile: async (data) => {
    try {
      const res = await axiosInstance.post("/auth/update-profile", data, { timeout: 60000 });
      set({ authUser: res.data.user });
      toast.success("Profile updated.");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update profile.");
      return false;
    }
  },
  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      return true;
    } catch {
      toast.error("Could not log out. Please try again.");
      return false;
    }
  },
}));

export { useAuthStore };
export default useAuthStore;



