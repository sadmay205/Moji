import { useFriendStore } from "@/stores/useFriendStore";
import FriendRequestItem from "./FriendRequestItem";

function SentRequest() {
  const { sentFriendList } = useFriendStore();

  if (!sentFriendList || sentFriendList.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You have no sent friend request.
      </p>
    );
  }
  return (
    <div className="space-y-3 mt-4">
      <>
        {sentFriendList.map((req) => (
          <FriendRequestItem
            key={req._id}
            requestInfo={req}
            type="sent"
            actions={
              <p className="text-muted-foreground text-sm">Waiting...</p>
            }
          />
        ))}
      </>
    </div>
  );
}

export default SentRequest;
