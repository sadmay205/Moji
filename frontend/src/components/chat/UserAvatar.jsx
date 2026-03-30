import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function UserAvatar({ type, name = "Moji", avatarUrl, className }) {
  const bgColor = !avatarUrl ? "bg-blue-500" : "";
  const fallbackLetter = name ? name.charAt(0).toUpperCase() : "?";

  return (
    <Avatar
      className={cn(
        className ?? "",
        type === "sidebar" && "size-12 text-base",
        type === "chat" && "size-8 text-sm",
        type === "profile" && "size-24 text-3xl shadow-md",
      )}
    >
      <AvatarImage src={avatarUrl} alt={name} />
      <AvatarFallback className={cn("text-white", bgColor)}>
        {fallbackLetter}
      </AvatarFallback>
    </Avatar>
  );
}

export default UserAvatar;
