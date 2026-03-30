import { useFriendStore } from "@/stores/useFriendStore";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { MessageCircleMore, User } from "lucide-react";
import UserAvatar from "../chat/UserAvatar";
import { Card } from "../ui/card";
import { useChatStore } from "@/stores/useChatStore";

function FriendListModal() {
  const { friends } = useFriendStore();
  const { createConversation } = useChatStore();

  const handleAddConversation = async (friendId) => {
    await createConversation("direct", "", [friendId], friendId);
  };

  return (
    <DialogContent className="glass max-w-md rounded-[20px] border-none">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-xl capitalize">
          <MessageCircleMore className="size-5" />
          Start a new chat
        </DialogTitle>
        <DialogDescription className="sr-only">
          Select a friend from your list to start chatting.
        </DialogDescription>
      </DialogHeader>

      {!friends || friends.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20 mt-4">
          <User className="size-12 mb-3 opacity-50" />
          <p className="text-sm font-medium">You don't have any friends yet.</p>
          <p className="text-xs mt-1">Add some friends to start chatting!</p>
        </div>
      ) : (
        <div className="space-y-4 mt-2">
          <h1 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Friend List
          </h1>

          <div className="space-y-2 max-h-60 overflow-y-auto beautiful-scrollbar pr-2">
            {friends.map((friend) => (
              <Card
                key={friend._id}
                onClick={() => handleAddConversation(friend._id)}
                className="p-3 cursor-pointer transition-smooth hover:shadow-soft glass hover:bg-muted/30 group/friendCard"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <UserAvatar
                      type="sidebar"
                      name={friend.displayName}
                      avatarUrl={friend.avatarUrl}
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <h2 className="font-semibold text-sm truncate">
                      {friend.displayName}
                    </h2>
                    <span className="text-sm text-muted-foreground">
                      @{friend.username}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </DialogContent>
  );
}

export default FriendListModal;
