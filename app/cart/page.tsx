import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CartList from "./CartList";

export default async function CartPage() {
  const session = await auth();
  
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session?.user?.id },
    include: { 
    product: {
      include: { 
        brand: true // <--- THIS IS LIKELY MISSING
      } 
    } 
  },
  });

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
      <CartList initialItems={cartItems} />
    </div>
  );
}