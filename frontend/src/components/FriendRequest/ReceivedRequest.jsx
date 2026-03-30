import { useFriendStore } from "@/stores/useFriendStore";
import FriendRequestItem from "./FriendRequestItem";
import { Button } from "../ui/button";
import { toast } from "sonner";

function ReceivedRequest() {
  const {
    acceptFriendRequest,
    declineFriendRequest,
    loading,
    receivedFriendList,
  } = useFriendStore();

  if (!receivedFriendList || receivedFriendList.length === 0) {
    return (
      <p className="text-sm text-muted-foreground mt-8 text-center">
        You have no received friend requests.
      </p>
    );
  }

  const handleAccept = async (requestId) => {
    try {
      await acceptFriendRequest(requestId);
      toast.success("Accepted friend successfully");
    } catch (error) {
      console.error("Error accepting friend request:", error);
      toast.error("Failed to accept request.");
    }
  };

  const handleDecline = async (requestId) => {
    try {
      await declineFriendRequest(requestId);
      toast.success("Delined friend successfully");
    } catch (error) {
      console.error("Error declining friend request:", error);
      toast.error("Failed to decline request.");
    }
  };

  return (
    <div className="space-y-3 mt-4">
      {receivedFriendList.map((req) => (
        <FriendRequestItem
          key={req._id}
          requestInfo={req}
          type="received"
          actions={
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => handleAccept(req._id)}
                disabled={loading}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="destructiveOutline"
                onClick={() => handleDecline(req._id)}
                disabled={loading}
              >
                Decline
              </Button>
            </div>
          }
        />
      ))}
    </div>
  );
}

export default ReceivedRequest;
