// lib/actions/logout.ts
"use server";

import { signOut } from "@/lib/auth";

export async function logoutAction() {
  try {
    await signOut({ redirectTo: "/login" });
  } catch (error) {
    // Re-throw redirect errors so Next.js handles the move
    throw error;
  }
}