import { useChatStore } from "@/stores/useChatStore";
import ChatWelcomeScreen from "./ChatWelcomeScreen";
import ChatWindowSkeletion from "../skeleton/ChatWindowSkeleton";
import { SidebarInset } from "../ui/sidebar";
import ChatWindowHeader from "./ChatWindowHeader";
import ChatWindowBody from "./ChatWindowBody";
import MessageInput from "./MessageInput";
import { useEffect } from "react";

function ChatWindowLayout() {
  const {
    activeConversationId,
    conversations,
    messagesLoading: loading,
    markAsSeen,
  } = useChatStore();

  const selectedConversation = conversations?.find(
    (c) => c._id === activeConversationId,
  );

  useEffect(() => {
    if (!selectedConversation) return;

    const markSeen = async () => {
      try {
        await markAsSeen();
      } catch (error) {
        console.error("Failed to mark as seen", error);
      }
    };

    markSeen();
  }, [markAsSeen, selectedConversation]);

  if (!selectedConversation) {
    return <ChatWelcomeScreen />;
  }

  if (loading) {
    return <ChatWindowSkeletion />;
  }
  return (
    <SidebarInset className="flex flex-1 h-full flex-col overflow-hidden rounded-sm shadow-md">
      {/* Header */}
      <ChatWindowHeader chat={selectedConversation} />
      {/* Body */}
      <div className="flex-1 overflow-y-auto bg-primary-foreground">
        <ChatWindowBody />
      </div>
      {/* Footer */}
      <MessageInput selectedConvo={selectedConversation} />
    </SidebarInset>
  );
}

export default ChatWindowLayout;
