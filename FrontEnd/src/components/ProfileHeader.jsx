import toast from "react-hot-toast";
import { useRef, useState } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { playChatSound } from "../lib/chatSounds";

async function prepareAvatar(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    bitmap.close();
  }
}

function ProfileHeader() {
  const { logout, authUser, updateProfile } = useAuthStore();
  const { isSoundEnabled, toggleSound, setSelectedUser, setActiveTab, onlineUsers } = useChatStore();
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef(null);

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
      toast.error("Choose an image smaller than 12 MB.");
      return;
    }
    setUploading(true);
    try {
      const image = await prepareAvatar(file);
      setPreview(image);
      await updateProfile({ profilePic: image });
    } catch {
      toast.error("Could not read this image. Try a JPEG or PNG.");
    } finally {
      setPreview(null);
      setUploading(false);
    }
  }

  async function signOut() {
    if (await logout()) {
      setSelectedUser(null);
      setActiveTab("chats");
    }
  }

  return (
    <div className="chat-profile">
      <button disabled={uploading} aria-label="Change profile picture" onClick={() => fileInput.current?.click()} className="chat-avatar-wrap">
        <img src={preview || authUser?.profilePic || "/avatar.png"} alt="" className="chat-profile-avatar" />
        {onlineUsers.includes(authUser?._id) && <span className="chat-online-dot" />}
      </button>
      <input ref={fileInput} type="file" accept="image/*" hidden onChange={upload} />
      <div className="min-w-0 flex-1">
        <p className="text-slate-200 font-medium truncate">{authUser?.fullname}</p>
        <p className="text-xs text-slate-400">{uploading ? "Uploading..." : onlineUsers.includes(authUser?._id) ? "Online" : "Offline"}</p>
      </div>
      <button aria-label={isSoundEnabled ? "Mute sounds" : "Enable sounds"} title={isSoundEnabled ? "Mute sounds" : "Enable sounds"} className="chat-icon-button" onClick={() => {
        if (!isSoundEnabled) playChatSound("mouse-click");
        toggleSound();
      }}>{isSoundEnabled ? <Volume2Icon size={18} /> : <VolumeOffIcon size={18} />}</button>
      <button aria-label="Logout" title="Logout" className="chat-icon-button" onClick={signOut}><LogOutIcon size={18} /></button>
    </div>
  );
}
export default ProfileHeader;
