import { useChatStore } from "../store/useChatStore";

function ChatListItem({ user }) {
  const { selectedUser, setSelectedUser, onlineUsers } = useChatStore();
  const online = onlineUsers.includes(user._id);
  return (
    <button type="button" className={`chat-list-item ${selectedUser?._id === user._id ? "chat-list-item-selected" : ""}`}
      onClick={() => setSelectedUser(user)}>
      <span className="chat-avatar-wrap">
        <img className="chat-list-avatar" src={user.profilePic || "/avatar.png"} alt="" />
        {online && <span className="chat-online-dot" aria-label="Online" />}
      </span>
      <span className="truncate">{user.fullname}</span>
    </button>
  );
}
export default ChatListItem;
