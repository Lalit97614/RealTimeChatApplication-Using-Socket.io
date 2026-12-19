import { useEffect } from "react";
import ActiveTabSwitch from "../components/ActiveTabSwitch";
import ChatContainer from "../components/ChatContainer";
import ChatsList from "../components/ChatsList";
import ContactList from "../components/ContactList";
import NoConversationPlaceholder from "../components/NoConversationPlaceholder";
import ProfileHeader from "../components/ProfileHeader";
import { useChatStore } from "../store/useChatStore";
import { axiosInstance } from "../lib/axios";

export default function ChatPage() {
  const { activeTab, selectedUser, setOnlineUsers } = useChatStore();
  useEffect(() => {
    const stream = new EventSource(axiosInstance.defaults.baseURL + "/message/presence", { withCredentials: true });
    stream.onmessage = (event) => {
      try { setOnlineUsers(JSON.parse(event.data)); } catch { /* Ignore incomplete updates. */ }
    };
    stream.onerror = () => setOnlineUsers([]);
    return () => { stream.close(); setOnlineUsers([]); };
  }, [setOnlineUsers]);

  return (
    <div className="chat-shell">
      <aside className={`chat-sidebar ${selectedUser ? "chat-sidebar-hidden" : ""}`}>
        <ProfileHeader />
        <ActiveTabSwitch />
        <div className="chat-sidebar-list">
          {activeTab === "chats" ? <ChatsList /> : <ContactList />}
        </div>
      </aside>
      <main className={`chat-main ${selectedUser ? "chat-main-selected" : ""}`}>
        {selectedUser ? <ChatContainer key={selectedUser._id} /> : <NoConversationPlaceholder />}
      </main>
    </div>
  );
}
