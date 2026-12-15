import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { isProductId } from "@/lib/catalog";

export const metadata: Metadata = { title: "Checkout | The Guitar House", description: "Complete your Cash on Delivery guitar order." };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string; quantity?: string }> }) {
  const params = await searchParams;
  const productId = params.product && isProductId(params.product) ? params.product : "cherry";
  const parsedQuantity = Number(params.quantity);
  const quantity = Number.isInteger(parsedQuantity) ? Math.min(5, Math.max(1, parsedQuantity)) : 1;
  return <CheckoutForm productId={productId} initialQuantity={quantity} />;
}
