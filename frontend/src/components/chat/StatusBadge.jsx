import { cn } from "@/lib/utils";

function StatusBadge({ status = "offline" }) {
  return (
    <div
      className={cn(
        "absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-2 border-background",
        status === "online" && "bg-green-500",
        status === "offline" && "bg-muted-foreground",
      )}
    ></div>
  );
}

export default StatusBadge;
