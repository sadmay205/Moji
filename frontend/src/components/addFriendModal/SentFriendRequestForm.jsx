import { UserPlus } from "lucide-react";
import { DialogFooter } from "../ui/dialog";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";

function SentFriendRequestForm({
  register,
  loading,
  searchUser,
  onSubmit,
  onBack,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4 mt-2">
      <p className="text-sm text-emerald-500">
        Found:{" "}
        <span className="font-semibold text-foreground">
          {searchUser?.displayName || searchUser?.username}
        </span>
      </p>

      <div className="space-y-2">
        <Label htmlFor="message" className="text-sm font-semibold">
          Message (Optional)
        </Label>
        <Textarea
          id="message"
          rows={3}
          placeholder="Hello, let's become friends!"
          className="glass border-border/50 focus:border-primary/50 transition-smooth resize-none"
          {...register("message")}
        />
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 glass hover:text-red-500 transition-smooth"
          onClick={onBack}
        >
          Back
        </Button>

        <Button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-chat text-white hover:opacity-90 transition-smooth"
        >
          {loading ? (
            <span>Sending...</span>
          ) : (
            <>
              <UserPlus className="size-4 mr-2" />
              Add Friend
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default SentFriendRequestForm;
