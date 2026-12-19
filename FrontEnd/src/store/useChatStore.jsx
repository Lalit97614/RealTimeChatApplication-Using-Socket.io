import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { playChatSound } from "../lib/chatSounds";

let contactsRequest;
let chatsRequest;

function soundPreference() {
  try { return localStorage.getItem("isSoundEnabled") === "true"; }
  catch { return false; }
}

export const useChatStore = create((set, get) => ({
  onlineUsers: [],
  setOnlineUsers: (onlineUsers) => set({ onlineUsers }),
  allContacts: [],
  chats: [],
  messages: [],
  activeTab: "chats",
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  isSoundEnabled: soundPreference(),

  toggleSound: () => {
    const enabled = !get().isSoundEnabled;
    try { localStorage.setItem("isSoundEnabled", String(enabled)); } catch { /* storage unavailable */ }
    set({ isSoundEnabled: enabled });
  },
  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedUser: (selectedUser) => set({ selectedUser, messages: [], isMessagesLoading: !!selectedUser }),

  getAllContacts: () => {
    if (contactsRequest) return contactsRequest;
    set({ isUsersLoading: true });
    contactsRequest = axiosInstance.get("/message/contects")
      .then((res) => set({ allContacts: res.data }))
      .catch(() => toast.error("Could not load contacts."))
      .finally(() => { contactsRequest = null; set({ isUsersLoading: false }); });
    return contactsRequest;
  },
  getMyChatPartners: () => {
    if (chatsRequest) return chatsRequest;
    set({ isUsersLoading: true });
    chatsRequest = axiosInstance.get("/message/chats")
      .then((res) => set({ chats: res.data }))
      .catch(() => toast.error("Could not load chats."))
      .finally(() => { chatsRequest = null; set({ isUsersLoading: false }); });
    return chatsRequest;
  },
  getMessagesByUserId: async (userId, silent = false) => {
    if (!silent) set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get("/message/" + userId);
      if (get().selectedUser?._id !== userId) return;
      const previous = get().messages;
      const ownId = useAuthStore.getState().authUser?._id;
      const known = new Set(previous.map((message) => message._id));
      if (silent && get().isSoundEnabled && res.data.some((message) => !known.has(message._id) && message.senderId !== ownId)) {
        playChatSound("notification");
      }
      // Keep a just-sent message if a refresh started before it was saved.
      const serverIds = new Set(res.data.map((message) => message._id));
      const newestServerTime = res.data.length ? new Date(res.data[res.data.length - 1].createdAt).getTime() : 0;
      const recent = previous.filter((message) => !serverIds.has(message._id) && message.senderId === ownId && new Date(message.createdAt).getTime() > newestServerTime);
      set({ messages: [...res.data, ...recent] });
    } catch {
      if (!silent && get().selectedUser?._id === userId) toast.error("Could not load messages.");
    } finally {
      if (get().selectedUser?._id === userId) set({ isMessagesLoading: false });
    }
  },
  sendMessage: async (data) => {
    const userId = get().selectedUser?._id;
    if (!userId) return false;
    try {
      const res = await axiosInstance.post("/message/send/" + userId, {
        text: data.text || undefined,
        image: data.image || undefined,
      });
      if (get().selectedUser?._id === userId) {
        set({ messages: [...get().messages.filter((message) => message._id !== res.data._id), res.data] });
      }
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || "Could not send message.");
      return false;
    }
  },
})); 

