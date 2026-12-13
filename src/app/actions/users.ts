"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

// Form actions report back through the URL so the page can show a message
// instead of crashing (production hides thrown server error messages).
function done(kind: "ok" | "error", message: string): never {
  revalidatePath("/admin/users");
  redirect(`/admin/users?${kind}=${encodeURIComponent(message)}`);
}

export async function createUserAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "staff") === "admin" ? "admin" : "staff";

  if (!email || !name || password.length < 6) {
    done("error", "Name, email, and password (min 6 characters) are required.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) done("error", `A user with the email ${email} already exists.`);

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: { email, name, passwordHash, role, active: true },
  });

  done("ok", `User ${email} created.`);
}

export async function setUserActiveAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!userId) done("error", "Missing user.");
  if (userId === admin.id && !active) {
    done("error", "You cannot deactivate your own account.");
  }
  const result = await prisma.user.updateMany({ where: { id: userId }, data: { active } });
  if (result.count === 0) done("error", "That user no longer exists.");
  done("ok", active ? "User activated." : "User deactivated. They can no longer sign in.");
}

export async function setUserRoleAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "") === "admin" ? "admin" : "staff";
  if (!userId) done("error", "Missing user.");
  if (userId === admin.id && role !== "admin") {
    done("error", "You cannot remove your own admin role.");
  }
  const result = await prisma.user.updateMany({ where: { id: userId }, data: { role } });
  if (result.count === 0) done("error", "That user no longer exists.");
  done("ok", `Role changed to ${role}.`);
}

export async function resetUserPasswordAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!userId || password.length < 6) {
    done("error", "Password must be at least 6 characters.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.user.updateMany({ where: { id: userId }, data: { passwordHash } });
  if (result.count === 0) done("error", "That user no longer exists.");
  done("ok", "Password updated.");
}
