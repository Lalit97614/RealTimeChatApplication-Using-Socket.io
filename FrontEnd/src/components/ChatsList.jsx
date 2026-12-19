import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import NoChatsFound from "./NoChatsFound";
import ChatListItem from "./ChatListItem";

function ChatsList() {
  const { getMyChatPartners, chats, isUsersLoading } = useChatStore();
  useEffect(() => { getMyChatPartners(); }, [getMyChatPartners]);
  if (isUsersLoading) return <UsersLoadingSkeleton />;
  if (!chats.length) return <NoChatsFound />;
  return chats.map((chat) => <ChatListItem key={chat._id} user={chat} />);
}
export default ChatsList;
