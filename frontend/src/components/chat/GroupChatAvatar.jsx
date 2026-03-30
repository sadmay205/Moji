import { Ellipsis } from "lucide-react";
import UserAvatar from "./UserAvatar";

function GroupChatAvatar({ participants, type }) {
  const avatar = [];
  const limit = Math.min(participants.length, 4);

  for (let i = 0; i < limit; i++) {
    const member = participants[i];
    avatar.push(
      <UserAvatar
        key={i}
        type={type}
        name={member.displayName}
        avatarUrl={member.avatarUrl}
      />,
    );
  }
  return (
    <div className="relative flex -space-x-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:ring-2">
      {avatar}
      {/* Show a "+X" badge if there are more than 4 participants */}
      {participants.length > 4 && (
        <div className="flex items-center z-10 justify-center size-8 rounded-full bg-muted ring-2 text-muted-foreground">
          <Ellipsis className="size-4" />
        </div>
      )}
    </div>
  );
}

export default GroupChatAvatar;
