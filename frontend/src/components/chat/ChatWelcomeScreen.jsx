import { SidebarInset } from "../ui/sidebar";
import { MessageSquareMore } from "lucide-react";
import ChatWindowHeader from "./ChatWindowHeader";

function ChatWelcomeScreen() {
  return (
    <SidebarInset className="flex flex-col flex-1 w-full h-full bg-background overflow-hidden rounded-sm shadow-md">
      <ChatWindowHeader />

      <div className="flex bg-primary-foreground flex-1 items-center justify-center p-4">
        <div className="flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center mb-8">
            <div className="absolute size-32 rounded-full bg-purple-500/20"></div>
            <div className="relative size-24 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
              <MessageSquareMore className="size-10 text-white fill-white/20" />
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-3 bg-linear-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
            Chào mừng bạn đến với Moji!
          </h2>

          <p className="text-muted-foreground max-w-sm">
            Chọn một cuộc hội thoại để bắt đầu chat!
          </p>
        </div>
      </div>
    </SidebarInset>
  );
}

export default ChatWelcomeScreen;
