import { XIcon } from "lucide-react";
import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";

function ChatHeader() {
  const { selectedUser, setSelectedUser, onlineUsers } = useChatStore();
  useEffect(() => {
    const handleKey = (event) => { if (event.key === "Escape") setSelectedUser(null); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setSelectedUser]);
  return (
    <header className="flex justify-between items-center bg-slate-800/50 border-b border-slate-700 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <img src={selectedUser.profilePic || "/avatar.png"} alt="" className="size-10 rounded-full object-cover" />
        <div>
          <h3 className="text-slate-200 font-medium truncate">{selectedUser.fullname}</h3>
          <p className="text-xs text-slate-400">{onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}</p>
        </div>
      </div>
      <button aria-label="Close conversation" onClick={() => setSelectedUser(null)}><XIcon className="size-5 text-slate-400" /></button>
    </header>
  );
}
export default ChatHeader;
