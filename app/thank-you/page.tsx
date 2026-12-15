import type { Metadata } from "next";
import Link from "next/link";
import { Check, House } from "lucide-react";
import { formatNpr } from "@/lib/catalog";

export const metadata: Metadata = { title: "Thank You | The Guitar House", robots: { index: false, follow: false } };

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ id?: string; product?: string; quantity?: string; total?: string }> }) {
  const params = await searchParams;
  const quantity = Math.max(1, Number(params.quantity) || 1);
  const total = Math.max(0, Number(params.total) || 0);
  return (
    <div className="thank-page">
      <section className="thank-card">
        <div className="success-icon"><Check size={38} strokeWidth={2.5} /></div>
        <p className="order-number">Order {params.id || "received"}</p>
        <h1>Thank you for your order!</h1>
        <p>We have received your order successfully. A confirmation has been sent to your email.</p>
        <div className="thank-details">
          <div className="thank-row"><span>Product ordered</span><strong>{params.product || "Electric Guitar"}</strong></div>
          <div className="thank-row"><span>Quantity</span><strong>{quantity}</strong></div>
          <div className="thank-row"><span>Total price</span><strong>{formatNpr(total)}</strong></div>
          <div className="thank-row"><span>Payment method</span><strong>Cash On Delivery</strong></div>
        </div>
        <p>Our sales representative will call you soon to confirm your order.</p>
        <Link href="/" className="btn btn-primary"><House size={16} /> Back to home</Link>
      </section>
    </div>
  );
}
