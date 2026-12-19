import { MessageCircleIcon } from "lucide-react";
import { useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { playChatSound } from "../lib/chatSounds";

function NoChatHistoryPlaceholder({ name }) {
  const { sendMessage, isSoundEnabled } = useChatStore();
  const [sending, setSending] = useState(false);
  async function send(text) {
    if (sending) return;
    setSending(true);
    if (isSoundEnabled) playChatSound("mouse-click");
    await sendMessage({ text });
    setSending(false);
  }
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="size-16 bg-cyan-500/15 rounded-full flex items-center justify-center mb-4">
        <MessageCircleIcon className="size-8 text-cyan-400" />
      </div>
      <h3 className="text-lg font-medium text-slate-200">Start a conversation with {name}</h3>
      <p className="text-slate-400 text-sm mt-2">Send a message to get started.</p>
      <div className="flex flex-wrap gap-2 justify-center mt-4">
        {[["👋 Say Hello", "Hello!"], ["🤝 How are you?", "How are you?"], ["📅 Meet up soon?", "Meet up soon?"]].map(([label, text]) => (
          <button key={text} disabled={sending} onClick={() => send(text)} className="px-3 py-2 text-xs text-cyan-400 bg-cyan-500/10 rounded-full hover:bg-cyan-500/20 disabled:opacity-50">{label}</button>
        ))}
      </div>
    </div>
  );
}
export default NoChatHistoryPlaceholder;
