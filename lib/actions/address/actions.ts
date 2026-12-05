"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { log } from "console";
import { revalidatePath } from "next/cache";

// 1. Updated Type to match Cult Beauty requirements
export type AddressInput = {
  id?: string;
  name: string;
  phone: string;
  company?: string;
  houseNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  county?: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export async function saveAddress(data: AddressInput) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) return { success: false, error: "UNAUTHORIZED" };

  try {
    await prisma.$transaction(async (tx) => {
      // 2. Handle Default Address logic
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      // 3. Prepare the data object to ensure consistency
      const addressPayload = {
        name: data.name,
        phone: data.phone,
        company: data.company,
        houseNumber: data.houseNumber,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2,
        city: data.city,
        county: data.county,
        postalCode: data.postalCode,
        country: data.country,
        isDefault: data.isDefault,
        userId: userId,
      };

      if (data.id) {
        // UPDATE EXISTING
        await tx.address.update({
          where: { id: data.id, userId },
          data: addressPayload,
        });
      } else {
        // CREATE NEW
        await tx.address.create({
          data: addressPayload,
        });
      }
    });

    revalidatePath("/profile/addresses");
    return { success: true };
  } catch (error) {
    console.error("Address Error:", error);
    return { success: false, error: "DATABASE_ERROR" };
  }
}

// export async function deleteAddress(id: string) {
//   const session = await auth();
//   if (!session?.user?.id) return { success: false, error: "UNAUTHORIZED" };

//   try {
//     await prisma.address.delete({
//       where: { id, userId: session.user.id },
//     });

//     revalidatePath("/profile/addresses");
//     return { success: true };
//   } catch (error) {
//     console.log(error);
//     return { success: false, error: "DELETE_FAILED" };
//   }
// }

export async function deleteAddress(id: string) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) return { success: false, error: "UNAUTHORIZED" };

  try {
    // We add userId to the where clause so users can ONLY delete their own addresses
    await prisma.address.delete({
      where: { 
        id: id,
        userId: userId 
      },
    });

    revalidatePath("/profile/addresses");
    return { success: true };
  } catch (error) {
    console.error("Delete Error:", error);
    return { success: false, error: "Could not delete address" };
  }
}