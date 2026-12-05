"use server"
import { signIn } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  await signIn("credentials", formData);
}