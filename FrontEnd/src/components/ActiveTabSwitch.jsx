import { useChatStore } from "../store/useChatStore";

function ActiveTabSwitch() {
  const { activeTab, setActiveTab } = useChatStore();
  return (
    <div className="chat-tabs" role="tablist" aria-label="Sidebar">
      {["chats", "contacts"].map((tab) => (
        <button key={tab} role="tab" aria-selected={activeTab === tab}
          className={`chat-tab ${activeTab === tab ? "chat-tab-active" : ""}`}
          onClick={() => setActiveTab(tab)}>
          {tab === "chats" ? "Chats" : "Contacts"}
        </button>
      ))}
    </div>
  );
}
export default ActiveTabSwitch;
