import { signOut } from "@/auth";

// Reached when a signed-in session belongs to a user who was deactivated or
// deleted: clear the session cookie and send them back to the login page.
export async function GET() {
  await signOut({ redirectTo: "/login?error=disabled" });
}
