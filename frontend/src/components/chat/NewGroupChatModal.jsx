import { useFriendStore } from "@/stores/useFriendStore";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { User, UserPlus } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import InviteSuggestionList from "../newGroupChat/InviteSuggestionList";
import SelectedUsersList from "../newGroupChat/SelectedUsersList";
import { toast } from "sonner";
import { useChatStore } from "@/stores/useChatStore";

function NewGroupChatModal() {
  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const { friends, getFriends } = useFriendStore();
  const [invitedUsers, setInvitedUsers] = useState([]);
  const { loading, createConversation } = useChatStore();

  const handleGetFriends = async () => {
    await getFriends();
  };

  const handleSelectFriend = (friend) => {
    setInvitedUsers([...invitedUsers, friend]);
    setSearch("");
  };

  const handleRemoveFriend = (friend) => {
    setInvitedUsers(invitedUsers.filter((u) => u._id !== friend._id));
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (invitedUsers.length === 0) {
        toast.warning(
          "Please invite at least one member to create a group chat.",
        );
        return;
      }

      await createConversation(
        "group",
        groupName,
        invitedUsers.map((u) => u._id),
        null,
      );

      setSearch("");
      setInvitedUsers([]);
    } catch (error) {
      console.error("Create group conversation error:", error);
    }
  };

  const filteredFriends = friends.filter(
    (friend) =>
      friend.displayName.toLowerCase().includes(search.toLowerCase()) &&
      !invitedUsers.some((u) => u._id === friend._id),
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          onClick={handleGetFriends}
          className="flex z-10 justify-center items-center size-5 rounded-full hover:bg-sidebar-accent transition cursor-pointer"
        >
          <User className="size-4" />
          <span className="sr-only">New Group Chat</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-106.25 border-none">
        <DialogHeader>
          <DialogTitle className="capitalize">New Group Chat</DialogTitle>
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Group name */}
            <div className="space-x-2">
              <Label htmlFor="groupName" className="text-sm font-semibold">
                Group Name
              </Label>

              <Input
                id="groupName"
                placeholder="Group Name"
                className="glass border-border/50 focus:border-primary/50 transition"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>

            {/* Invite members */}
            <div className="space-y-2">
              <Label htmlFor="invite" className="text-sm font-semibold">
                Invite Members
              </Label>

              <Input
                id="invite"
                placeholder="Find member you want to invite"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {/* List friends recommend */}
              {search && filteredFriends.length > 0 && (
                <InviteSuggestionList
                  filteredFriends={filteredFriends}
                  onSelect={handleSelectFriend}
                />
              )}

              {/* List friends user chosen */}
              <SelectedUsersList
                invitedUsers={invitedUsers}
                onRemove={handleRemoveFriend}
              />
            </div>

            <DialogFooter>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-chat text-white hover:opacity-90 transition-smooth"
              >
                {loading ? (
                  <span>Creating...</span>
                ) : (
                  <>
                    <UserPlus className="size-4 mr-2" />
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export default NewGroupChatModal;
