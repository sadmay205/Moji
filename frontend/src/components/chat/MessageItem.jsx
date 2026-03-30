import { cn, formatMessageTime } from "@/lib/utils";
import UserAvatar from "./UserAvatar";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

function MessageItem({
  message,
  index,
  messages,
  selectedConvo,
  lastMessageStatus,
}) {
  const prev = index + 1 < messages.length ? messages[index + 1] : null;

  const isShowTime =
    index === 0 ||
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt).getTime() >
      300000;

  const isGroupBreak =
    isShowTime || message.senderId.toString() !== prev?.senderId.toString();

  const participant = selectedConvo?.participants?.find(
    (p) => p._id === message.senderId,
  );

  return (
    <>
      {/* Thời gian (Chỉ hiện khi có group break để đỡ rác màn hình) */}
      {isShowTime && (
        <div className="flex justify-center w-full my-3">
          <span className="text-xs text-muted-foreground px-1">
            {formatMessageTime(new Date(message.createdAt))}
          </span>
        </div>
      )}
      <div
        className={cn(
          "flex gap-2 message-bounce w-full mb-1",
          message.isOwn ? "justify-end" : "justify-start",
        )}
      >
        {/* Avatar */}
        {!message.isOwn && (
          <div className="w-8 shrink-0 flex items-end">
            {isGroupBreak && (
              <UserAvatar
                type="chat"
                name={participant?.displayName || "Moji"}
                avatarUrl={participant?.avatarUrl}
              />
            )}
          </div>
        )}

        {/* Content */}
        <div
          className={cn(
            "max-w-[75%] lg:max-w-md flex flex-col",
            message.isOwn ? "items-end" : "items-start",
          )}
        >
          {/* Bong bóng chat */}
          <Card
            className={cn(
              "px-3 py-2 shadow-sm border-0",
              message.isOwn
                ? "bg-blue-600 text-white rounded-2xl rounded-tr-sm" // Bo tròn, góc trên phải nhọn
                : "bg-muted text-foreground rounded-2xl rounded-tl-sm", // Bo tròn, góc trên trái nhọn
            )}
          >
            {/* Thay vì wrap-break-word tự chế, dùng chuẩn Tailwind */}
            <p className="text-sm leading-relaxed wrap-break-words whitespace-pre-wrap">
              {message.content}
            </p>
          </Card>

          {/* Seen/ Delivered status (Chỉ hiện ở tin nhắn cuối cùng của mình) */}
          {message.isOwn &&
            (message._id === selectedConvo?.lastMessageId?._id ||
              message._id === selectedConvo?.lastMessageId) && (
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0 h-4 border-0 mt-0.5 font-normal",
                  lastMessageStatus === "seen"
                    ? "text-blue-500" // Đã xem thường màu xanh dương
                    : "text-muted-foreground",
                )}
              >
                {lastMessageStatus === "seen" ? "Đã xem" : "Đã nhận"}
              </Badge>
            )}
        </div>
      </div>
    </>
  );
}

export default MessageItem;
