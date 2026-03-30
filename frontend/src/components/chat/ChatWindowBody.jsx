import { useChatStore } from "@/stores/useChatStore";
import ChatWelcomeScreen from "./ChatWelcomeScreen";
import MessageItem from "./MessageItem";
import { useEffect, useLayoutEffect, useRef } from "react";
import InfiniteScroll from "react-infinite-scroll-component";

function ChatWindowBody() {
  const {
    activeConversationId,
    conversations,
    messages: allMessages,
    fetchMessages,
  } = useChatStore();

  const messages = allMessages[activeConversationId]?.items ?? [];
  const reversedMessages = [...messages].reverse();
  const hasMore = allMessages[activeConversationId]?.hasMore ?? false;
  const key = `chat-scroll-${activeConversationId}`;
  const selectedConversation = conversations.find(
    (c) => c._id === activeConversationId,
  );

  if (!selectedConversation) {
    return <ChatWelcomeScreen />;
  }

  // ref
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  // TỐI ƯU: Tính toán trực tiếp, không dùng useState/useEffect để tránh render 2 lần
  const lastMessage = selectedConversation.lastMessage;
  const seenBy = selectedConversation.seenBy ?? [];

  // Nếu có tin nhắn cuối và có người đã xem -> seen, ngược lại -> delivered
  const lastMessageStatus =
    lastMessage && seenBy.length > 0 ? "seen" : "delivered";

  useEffect(() => {
    // Nếu ref chưa render ra (ví dụ lúc đang hiện "No messages yet") thì bỏ qua
    if (!messagesEndRef.current) return;

    // Cuộn xuống đáy ngay lập tức
    messagesEndRef.current.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });

    // TỐI ƯU: Theo dõi cả ID phòng (để cuộn khi đổi phòng)
    // VÀ chiều dài mảng tin nhắn (để cuộn khi có tin mới tới/gửi đi)
  }, [activeConversationId, lastMessage?._id]);

  const fetchMoreMessages = async () => {
    if (!activeConversationId) return;

    try {
      await fetchMessages(activeConversationId);
    } catch (error) {
      console.error("Error fetching more messages:", error);
    }
  };

  const handleScrollSave = () => {
    const container = containerRef.current;

    if (!container || !activeConversationId) return;

    sessionStorage.setItem(
      key,
      JSON.stringify({
        scrollTop: container.scrollTop,
        scrollHeight: container.scrollHeight,
      }),
    );
  };

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container || !activeConversationId) return;

    const item = sessionStorage.getItem(key);

    if (item) {
      const { scrollTop } = JSON.parse(item);
      requestAnimationFrame(() => {
        container.scrollTop = scrollTop;
      });
    }
  }, [messages.length]);

  if (!messages.length) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No messages yet
      </div>
    );
  }

  return (
    <div className="p-4 bg-primary-foreground h-full flex flex-col overflow-hidden">
      <div
        id="scrollableDiv"
        ref={containerRef}
        onScroll={handleScrollSave}
        className="flex flex-col-reverse overflow-y-auto overflow-x-hidden beautiful-scrollbar"
      >
        <div ref={messagesEndRef}></div>
        <InfiniteScroll
          dataLength={messages.length}
          next={fetchMoreMessages}
          hasMore={hasMore}
          scrollableTarget="scrollableDiv"
          loader={<p>Loading...</p>}
          inverse={true}
          style={{
            display: "flex",
            flexDirection: "column-reverse",
            overflow: "visible",
          }}
        >
          {reversedMessages.map((message, index) => (
            <MessageItem
              key={message._id}
              message={message}
              index={index}
              messages={reversedMessages}
              selectedConvo={selectedConversation}
              lastMessageStatus={lastMessageStatus}
            />
          ))}
        </InfiniteScroll>
      </div>
    </div>
  );
}

export default ChatWindowBody;
