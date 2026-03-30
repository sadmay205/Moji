import { useFriendStore } from "@/stores/useFriendStore";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { MessageCircle } from "lucide-react";
import { Card } from "../ui/card";
import FriendLlistModal from "../createNewChat/FriendListModal";

function CreateNewChat() {
  const { getFriends } = useFriendStore();

  const handleGetFriends = async () => {
    await getFriends();
  };

  return (
    <div className="flex gap-2">
      <Card
        className="flex-1 p-3 glass hover:shadow-soft transition-smooth cursor-pointer group"
        onClick={handleGetFriends}
      >
        <Dialog>
          <DialogTrigger>
            <div className="flex items-center gap-4">
              <div className="size-8 bg-gradient-chat rounded-full flex items-center justify-center group-hover:scale-110 transition-bounce">
                <MessageCircle className="size-4 text-white" />
              </div>
              <span className="text-sm font-medium capitalize">New Chat</span>
            </div>
          </DialogTrigger>

          <FriendLlistModal />
        </Dialog>
      </Card>
    </div>
  );
}

export default CreateNewChat;
