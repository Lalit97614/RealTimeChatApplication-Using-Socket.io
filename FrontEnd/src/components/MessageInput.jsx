import { useRef, useState } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import { playChatSound } from "../lib/chatSounds";
import toast from "react-hot-toast";
import { ImageIcon, SendIcon, XIcon } from "lucide-react";

function MessageInput() {
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [sending, setSending] = useState(false);
  const fileInput = useRef(null);
  const { sendMessage, isSoundEnabled } = useChatStore();

  async function submit(e) {
    e.preventDefault();
    if ((!text.trim() && !image) || sending) return;
    setSending(true);
    if (isSoundEnabled) playChatSound("mouse-click");
    const sent = await sendMessage({ text: text.trim(), image });
    if (sent) {
      setText("");
      setImage(null);
      if (fileInput.current) fileInput.current.value = "";
    }
    setSending(false);
  }

  function selectImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 6 * 1024 * 1024) {
      toast.error("Choose an image smaller than 6 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <div className="p-3 border-t border-slate-700">
      {image && <div className="flex items-center gap-2 mb-2">
        <img src={image} alt="Attachment preview" className="size-16 rounded-lg object-cover" />
        <button aria-label="Remove image" onClick={() => { setImage(null); if (fileInput.current) fileInput.current.value = ""; }} className="text-slate-300"><XIcon size={18} /></button>
      </div>}
      <form onSubmit={submit} className="flex gap-2 items-center">
        <input aria-label="Message" value={text} maxLength={5000} onChange={(e) => { setText(e.target.value); if (isSoundEnabled) playRandomKeyStrokeSound(); }} className="min-w-0 flex-1 bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-slate-200" placeholder="Type your message..." />
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={selectImage} />
        <button type="button" aria-label="Attach image" onClick={() => fileInput.current?.click()} className="text-slate-400"><ImageIcon size={20} /></button>
        <button type="submit" aria-label="Send message" disabled={sending || (!text.trim() && !image)} className="bg-cyan-600 text-white rounded-lg p-2 disabled:opacity-50"><SendIcon size={20} /></button>
      </form>
    </div>
  );
}
export default MessageInput;
