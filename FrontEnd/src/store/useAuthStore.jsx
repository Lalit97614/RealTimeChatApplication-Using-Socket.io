
import { create } from "zustand";

const useAuthStore = create((set) => ({
  authUser: {
    name: "john",
    _id: 13,
    age: 25
  },

  isLoggedIn: false,

  login: () => {
    console.log("we just logged in");
    set({ isLoggedIn: true });
  },
}));

export default useAuthStore;
