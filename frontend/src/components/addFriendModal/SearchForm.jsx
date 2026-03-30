import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { DialogClose, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import { Search } from "lucide-react";

function SearchForm({
  register,
  errors,
  usernameValue,
  loading,
  isFound,
  searchedUsername,
  onSubmit,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username" className="text-sm font-semibold">
          Find with username
        </Label>
        <Input
          id="username"
          placeholder="Search by username"
          className="glass border-border/50 focus:border-primary/50 transition-smooth rounded-xl"
          {...register("username", {
            required: "Username is required",
          })}
        />{" "}
        {errors.username && (
          <p className="text-red-500 text-sm">{errors.username.message}</p>
        )}
        {isFound === false && (
          <p className="text-red-500 text-sm">
            Not Found{" "}
            <span className="font-semibold">(@{searchedUsername})</span>
          </p>
        )}
      </div>

      <DialogFooter className="pt-2 gap-2 sm:gap-0">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="flex-1 glass hover:text-red-500 rounded-full"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={loading || !usernameValue?.trim()}
          className="flex-1 bg-gradient-chat text-white hover:opacity-90 transition-smooth rounded-full"
        >
          {loading ? (
            <span>Loading...</span>
          ) : (
            <>
              <Search className="size-4 mr-2" />
              Search
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default SearchForm;
