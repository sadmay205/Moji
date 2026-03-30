import { useAuthStore } from "@/stores/useAuthStore";
import { useState } from "react";
import { Button } from "../ui/button";
import { ImagePlus, Send } from "lucide-react";
import { Input } from "../ui/input";
import EmojiPicker from "./EmojiPicker";
import { useChatStore } from "@/stores/useChatStore";
import { toast } from "sonner";

function MessageInput({ selectedConvo }) {
  const { user } = useAuthStore();
  const { sendDirectMessage, sendGroupMessage } = useChatStore();
  const [value, setValue] = useState("");

  if (!user) return null;

  const sendMessage = async (e) => {
    if (e) e.preventDefault();

    if (!value.trim()) return;

    const content = value;
    setValue("");

    try {
      if (selectedConvo.type === "direct") {
        const participants = selectedConvo.participants;
        const otherUser = participants.find((p) => p._id !== user._id);
        const recipientId = otherUser?._id || user._id;
        await sendDirectMessage(recipientId, content);
      } else {
        await sendGroupMessage(selectedConvo._id, content);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to send message");
      setValue(content);
    }
  };

  return (
    <form
      onSubmit={sendMessage}
      className="flex items-center gap-2 p-3 min-h-14"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="hover:bg-primary/10 transition"
      >
        <ImagePlus className="size-4" />
      </Button>

      <div className="flex-1 relative">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Type a message..."
          className="pr-12 h-10 bg-background border-border/50 focus:border-primary/50 transition resize-none rounded-full"
        />
        <div className="absolute right-1 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
          <EmojiPicker onChange={(emoji) => setValue((prev) => prev + emoji)} />
        </div>
      </div>

      <Button
        type="submit"
        disabled={!value.trim()}
        size="icon"
        className={`rounded-full transition-all duration-200 shrink-0 ${
          value.trim()
            ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:scale-105"
            : "bg-gray-200 text-gray-400 dark:bg-gray-800 dark:text-gray-500"
        }`}
      >
        <Send className="size-4" />
      </Button>
    </form>
  );
}

export default MessageInput;
