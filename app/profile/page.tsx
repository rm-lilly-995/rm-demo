// Your Prisma client instance
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient"; // We'll move the UI here
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  redirect("/account/profile");
}