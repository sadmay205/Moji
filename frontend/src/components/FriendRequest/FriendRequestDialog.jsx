import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFriendStore } from "@/stores/useFriendStore";
import SentRequest from "./SentRequest";
import ReceivedRequest from "./ReceivedRequest";

function FriendRequestDialog({ open, setOpen }) {
  const [tab, setTab] = useState("received");
  const { getAllFriendRequest } = useFriendStore();

  useEffect(() => {
    if (open) {
      const loadRequest = async () => {
        try {
          await getAllFriendRequest();
        } catch (error) {
          console.error("Error loading friend request:", error);
        }
      };
      loadRequest();
    }
  }, [open, getAllFriendRequest]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-[20px] border-none">
        <DialogHeader>
          <DialogTitle>Friend Requests</DialogTitle>
          <DialogDescription className="sr-only">
            Manage your received and sent friend requests.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-full glass p-1 h-11">
            <TabsTrigger value="received" className="rounded-full h-full">
              Received
            </TabsTrigger>
            <TabsTrigger value="sent" className="rounded-full h-full">
              Sent
            </TabsTrigger>
          </TabsList>

          <TabsContent value="received" className="mt-4">
            <ReceivedRequest />
          </TabsContent>
          <TabsContent value="sent" className="mt-4">
            <SentRequest />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

export default FriendRequestDialog;
