import { useEffect, useRef, useState } from "react";
import { LogOut, Send, MessageCircle, ImagePlus } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import useAuthStore from "../store/useAuthStore";

function Conversation({ contact }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const end = useRef(null);
  const revision = useRef(0);
  const fileInput = useRef(null);
  const { authUser } = useAuthStore();

  useEffect(() => {
    let active = true;
    let timer;
    async function refresh() {
      const current = revision.current;
      try {
        const res = await axiosInstance.get("/message/" + contact._id);
        if (active && current === revision.current) {
          setMessages((previous) => JSON.stringify(previous) === JSON.stringify(res.data) ? previous : res.data);
        }
      } catch {
        // A later refresh can recover from a temporary connection failure.
      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(refresh, 30000);
        }
      }
    }
    refresh();
    return () => { active = false; clearTimeout(timer); };
  }, [contact._id]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(e) {
    e.preventDefault();
    if ((!text.trim() && !image) || sending) return;
    setSending(true);
    revision.current += 1;
    try {
      const res = await axiosInstance.post("/message/send/" + contact._id, { text: text.trim(), image: image || undefined });
      revision.current += 1;
      setMessages((previous) => [...previous.filter((m) => m._id !== res.data._id), res.data]);
      setText("");
      setImage("");
      if (fileInput.current) fileInput.current.value = "";
    } catch (error) {
      toast.error(error.response?.data?.error || "Message could not be sent.");
    } finally {
      setSending(false);
    }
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
    <section className="flex flex-1 min-w-0 flex-col">
      <header className="border-b border-slate-700 p-4 font-semibold text-slate-100">{contact.fullname}</header>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading && <p className="text-slate-400">Loading messages...</p>}
        {!loading && messages.length === 0 && <p className="text-slate-400">Start the conversation.</p>}
        {messages.map((m) => (
          <div key={m._id} className={String(m.senderId) === String(authUser?._id || authUser?.id) ? "text-right" : "text-left"}>
            <div className="inline-block max-w-[85%] rounded-xl bg-slate-700 px-4 py-2 text-slate-100 break-words">
              {m.image && <img src={m.image} alt="Shared attachment" className="max-h-56 rounded-lg" />}
              {m.text && <p>{m.text}</p>}
              <small className="text-slate-400">{new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="border-t border-slate-700 p-3">
        {image && <button type="button" className="text-cyan-400 mb-2" onClick={() => { setImage(""); if (fileInput.current) fileInput.current.value = ""; }}>Remove image</button>}
        <div className="flex items-center gap-2">
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={selectImage} />
          <button type="button" aria-label="Attach image" onClick={() => fileInput.current?.click()} className="text-slate-300"><ImagePlus /></button>
          <input className="min-w-0 flex-1 rounded-lg bg-slate-800 p-3 text-white" placeholder="Write a message..." maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" disabled={sending || (!text.trim() && !image)} aria-label="Send message" className="rounded-lg bg-cyan-600 p-3 text-white disabled:opacity-50"><Send size={20} /></button>
        </div>
      </form>
    </section>
  );
}

export default function ChatPage() {
  const { authUser, logout } = useAuthStore();
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    axiosInstance.get("/message/contects").then((res) => {
      if (active) setContacts(res.data);
    }).catch(() => { if (active) toast.error("Could not load contacts."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return (
    <div className="relative z-10 flex h-[85vh] min-h-[420px] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-xl">
      <aside className="w-36 sm:w-64 shrink-0 overflow-y-auto border-r border-slate-700">
        <div className="p-4 border-b border-slate-700">
          <MessageCircle className="text-cyan-400 mb-2" />
          <p className="font-semibold text-white break-words">{authUser?.fullname}</p>
          <button onClick={logout} className="mt-2 flex items-center gap-1 text-sm text-slate-400"><LogOut size={16} /> Logout</button>
        </div>
        <p className="p-3 text-xs uppercase text-slate-400">Contacts</p>
        {loading && <p className="px-3 text-slate-400">Loading...</p>}
        {!loading && contacts.length === 0 && <p className="px-3 text-sm text-slate-400">No other users yet.</p>}
        {contacts.map((contact) => (
          <button key={contact._id} onClick={() => setSelected(contact)} className={`block w-full p-3 text-left break-words text-slate-100 hover:bg-slate-800 ${selected?._id === contact._id ? "bg-slate-800" : ""}`}>{contact.fullname}</button>
        ))}
      </aside>
      {selected ? <Conversation key={selected._id} contact={selected} /> : <div className="flex flex-1 items-center justify-center p-4 text-slate-400">Select a contact to chat.</div>}
    </div>
  );
}

