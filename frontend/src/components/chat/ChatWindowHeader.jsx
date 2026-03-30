import { useChatStore } from "@/stores/useChatStore";
import { SidebarTrigger } from "../ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { Separator } from "../ui/separator";
import UserAvatar from "./UserAvatar";
import StatusBadge from "./StatusBadge";
import GroupChatAvatar from "./GroupChatAvatar";
import { useSocketStore } from "@/stores/useSocketStore";

function ChatWindowHeader({ chat }) {
  const { conversations, activeConversationId } = useChatStore();
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  let otherUser;

  const currentChat =
    chat ?? conversations.find((c) => c._id === activeConversationId);

  if (!currentChat) {
    return (
      <header className="md:hidden sticky top-0 z-10 flex items-center gap-2 px-4 py-2 w-full">
        <SidebarTrigger className="-ml-1 text-foreground" />
      </header>
    );
  }

  if (currentChat.type === "direct") {
    const otherUsers = currentChat.participants.filter(
      (p) => p._id !== user._id,
    );
    otherUser = otherUsers.length > 0 ? otherUsers[0] : null;

    if (!user || !otherUser) {
      return null;
    }
  }

  return (
    <header className="sticky top-0 z-10 px-4 py-2 flex items-center bg-background border-b h-14">
      <div className="flex items-center gap-2 w-full">
        <SidebarTrigger className="-ml-1 text-foreground" />

        <Separator
          orientation="vertical"
          className="mr-2 h-4 data-[orientation=vertical]:h-4"
        />

        <div className="p-2 w-full flex items-center gap-2">
          {/* Avatar */}
          <div className="relative">
            {currentChat.type === "direct" ? (
              <>
                <UserAvatar
                  type={"sidebar"}
                  name={otherUser?.displayName}
                  avatarUrl={otherUser?.avatarUrl}
                />
                {/* todo: socket io */}
                <StatusBadge
                  status={
                    onlineUsers.includes(otherUser?._id ?? "")
                      ? "online"
                      : "offline"
                  }
                />
              </>
            ) : (
              <GroupChatAvatar
                participants={currentChat.participants}
                type="sidebar"
              />
            )}
          </div>

          {/* Name */}
          <h2 className="font-semibold text-foreground">
            {currentChat.type === "direct"
              ? otherUser?.displayName
              : currentChat.group?.name || "Nhóm Chat"}
          </h2>
        </div>
      </div>
    </header>
  );
}

export default ChatWindowHeader;
