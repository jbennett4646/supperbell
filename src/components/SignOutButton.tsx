import { signOut } from "@/app/login/actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="min-h-11 px-2 font-semibold underline underline-offset-4">
        Sign out
      </button>
    </form>
  );
}
