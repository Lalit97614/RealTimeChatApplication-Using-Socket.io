import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";
import ChatListItem from "./ChatListItem";

function ContactList() {
  const { getAllContacts, allContacts, isUsersLoading } = useChatStore();
  useEffect(() => { getAllContacts(); }, [getAllContacts]);
  if (isUsersLoading) return <UsersLoadingSkeleton />;
  if (!allContacts.length) return <p className="chat-list-empty">No contacts yet.</p>;
  return allContacts.map((contact) => <ChatListItem key={contact._id} user={contact} />);
}
export default ContactList;
