import { X } from "lucide-react";
import UserAvatar from "../chat/UserAvatar";

function SelectedUsersList({ invitedUsers, onRemove }) {
  if (invitedUsers.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      {invitedUsers.map((user) => (
        <div
          key={user._id}
          className="flex items-center gap-1 bg-muted text-sm rounded-full px-3 py-1"
        >
          <UserAvatar
            type="chat"
            name="user.displayName"
            avatarUrl="user.avatarUrl"
          />
          <span>{user.displayName}</span>
          <X
            className="size-3 cursor-pointer hover:text-destructive"
            onClick={() => onRemove(user)}
          />
        </div>
      ))}
    </div>
  );
}

export default SelectedUsersList;
