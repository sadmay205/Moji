// import { MoreHorizontal } from "lucide-react";
// import { Card } from "../ui/card";
// import { formatOnlineTime, cn } from "@/lib/utils";

// function ChatCard({
//   convoId,
//   name,
//   timestamp,
//   isActive,
//   onSelect,
//   unreadCount,
//   leftSection,
//   subtitle,
// }) {
//   return (
//     <Card
//       className={cn(
//         "border-none p-3 cursor-pointer transition-smooth glass hover:bg-muted/20",
//         isActive &&
//           "ring-2 ring-primary/50 bg-gradient-to-r from-primary-glow/20 to-primary-foreground",
//       )}
//       onClick={() => onSelect(convoId)}
//     >
//       <div className="flex items-center gap-3">
//         {/* Phần Avatar bên trái */}
//         <div className="relative shrink-0">{leftSection}</div>

//         {/* Phần nội dung chính */}
//         <div className="flex-1 min-w-0">
//           <div className="flex items-center justify-between mb-1">
//             <h3
//               className={cn(
//                 "font-semibold text-sm truncate",
//                 unreadCount && unreadCount > 0
//                   ? "text-foreground"
//                   : "text-muted-foreground",
//               )}
//             >
//               {name}
//             </h3>

//             <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">
//               {timestamp ? formatOnlineTime(timestamp) : "Now"}
//             </span>
//           </div>

//           <div className="flex items-center justify-between">
//             <div className="text-xs text-muted-foreground truncate pr-2">
//               {subtitle}
//             </div>
//             <MoreHorizontal className="size-5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:size-5 transition-smooth" />

//             {unreadCount > 0 && (
//               <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
//                 {unreadCount}
//               </span>
//             )}
//           </div>
//         </div>
//       </div>
//     </Card>
//   );
// }

// export default ChatCard;

import { MoreHorizontal } from "lucide-react";
import { Card } from "../ui/card";
import { formatOnlineTime, cn } from "@/lib/utils";

function ChatCard({
  convoId,
  name,
  timestamp,
  isActive,
  onSelect,
  unreadCount,
  leftSection,
  subtitle,
}) {
  return (
    <Card
      className={cn(
        "group border-none p-3 cursor-pointer transition-smooth glass hover:bg-muted/20",
        isActive &&
          "ring-2 ring-primary/50 bg-gradient-to-r from-primary-glow/20 to-primary-foreground",
      )}
      onClick={() => onSelect(convoId)}
    >
      <div className="flex items-center gap-3">
        {/* Phần Avatar bên trái */}
        <div className="relative shrink-0">{leftSection}</div>

        {/* Phần nội dung chính */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3
              className={cn(
                "font-semibold text-sm truncate",
                unreadCount && unreadCount > 0
                  ? "text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {name}
            </h3>

            <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
              {timestamp ? formatOnlineTime(timestamp) : "Now"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground truncate pr-2">
              {subtitle}
            </div>

            {/* 2. GOM CỤM ICON VÀ BADGE VÀO ĐÂY */}
            <div className="flex items-center gap-1.5 shrink-0">
              <MoreHorizontal className="size-5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground transition-smooth" />

              {unreadCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ChatCard;
