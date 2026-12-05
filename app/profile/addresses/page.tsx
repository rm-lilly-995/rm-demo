
import { AddressCard } from "@/components/Address/AddressCard";
import { AddAddressButton } from "@/components/Address/AddAddressButton";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AddressPage() {
  redirect("/account/addresses");
}