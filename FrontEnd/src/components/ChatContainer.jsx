import { useEffect, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import NoChatHistoryPlaceholder from "./NoChatHistoryPlaceholder";
import MessageInput from "./MessageInput";
import MessagesLoadingSkeleton from "./MessagesLoadingSkeleton";

function ChatContainer() {
  const { selectedUser, getMessagesByUserId, messages, isMessagesLoading } = useChatStore();
  const { authUser } = useAuthStore();
  const end = useRef(null);
  const userId = selectedUser._id;

  useEffect(() => {
    let active = true;
    let timer;
    async function refresh() {
      await getMessagesByUserId(userId, true);
      if (active) timer = setTimeout(refresh, 30000);
    }
    getMessagesByUserId(userId).then(() => {
      if (active) timer = setTimeout(refresh, 30000);
    });
    return () => { active = false; clearTimeout(timer); };
  }, [userId, getMessagesByUserId]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  return (
    <>
      <ChatHeader />
      <div className="flex-1 px-3 sm:px-6 overflow-y-auto py-4">
        {isMessagesLoading ? <MessagesLoadingSkeleton /> : messages.length ? (
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg) => (
              <div key={msg._id} className={`chat ${msg.senderId === authUser?._id ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble break-words ${msg.senderId === authUser?._id ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-200"}`}>
                  {msg.image && <img src={msg.image} alt="Shared attachment" className="rounded-lg max-h-48" />}
                  {msg.text && <p>{msg.text}</p>}
                  <small className="opacity-75">{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
                </div>
              </div>
            ))}
            <div ref={end} />
          </div>
        ) : <NoChatHistoryPlaceholder name={selectedUser.fullname} />}
      </div>
      <MessageInput />
    </>
  );
}
export default ChatContainer;
