"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, LockKeyhole, PackageCheck, ShieldCheck, Truck, WalletCards } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatNpr, products, type ProductId } from "@/lib/catalog";
import { getEmailTypoSuggestion } from "@/lib/email-validation";

type Props = { productId: ProductId; initialQuantity: number };
type Fields = "fullName" | "phone" | "email" | "location";
type Errors = Partial<Record<Fields, string>>;

export function CheckoutForm({ productId, initialQuantity }: Props) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(initialQuantity);
  const [submitting, setSubmitting] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const product = products[productId];
  const total = product.offerPrice * quantity;

  function validate(form: FormData) {
    const next: Errors = {};
    const fullName = String(form.get("fullName") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const email = String(form.get("email") || "").trim();
    const location = String(form.get("location") || "").trim();
    if (fullName.length < 2) next.fullName = "Please enter your full name.";
    if (!/^(?:\+977[- ]?)?9\d{9}$/.test(phone)) next.phone = "Enter a valid Nepal mobile number, such as 9841186218.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Enter a valid email address.";
    } else {
      const suggestion = getEmailTypoSuggestion(email);
      if (suggestion) next.email = `This email domain looks misspelled. Did you mean ${suggestion}?`;
    }
    if (location.length < 5) next.location = "Kindly share your exact location.";
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setServerError("");
    const formData = new FormData(event.currentTarget);
    const nextErrors = validate(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.get("fullName"), phone: formData.get("phone"), email: formData.get("email"),
          location: formData.get("location"), productId, quantity,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.fields) {
          const apiErrors: Errors = {};
          for (const key of Object.keys(data.fields) as Fields[]) apiErrors[key] = data.fields[key]?.[0];
          setErrors(apiErrors);
        }
        if (data.saved) {
          setOrderSaved(true);
          setServerError(data.error || "Your order was saved, but confirmation delivery needs attention. Please do not submit it again.");
          setSubmitting(false);
          return;
        }
        throw new Error(data.error || "Order submission failed.");
      }
      const order = data.order;
      const query = new URLSearchParams({ id: order.orderId, product: order.productName, quantity: String(order.quantity), total: String(order.totalPrice) });
      router.push(`/thank-you?${query}`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Order submission failed. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="checkout-page">
      <div className="checkout-shell">
        <div className="checkout-top">
          <div><span className="eyebrow">One step from your sound</span><h1>Complete your order</h1></div>
          <span className="secure-note"><LockKeyhole size={16} /> Secure server-side order processing</span>
        </div>
        <div className="checkout-grid">
          <form className="form-card" onSubmit={submit} noValidate>
            <h2>Delivery details</h2>
            {serverError && <div className="error-banner" role="alert">{serverError}</div>}
            <div className="field-grid">
              <div className="field"><label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" autoComplete="name" placeholder="Your full name" aria-invalid={!!errors.fullName} />{errors.fullName && <div className="field-error">{errors.fullName}</div>}</div>
              <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" autoComplete="tel" inputMode="tel" placeholder="9841186218" aria-invalid={!!errors.phone} />{errors.phone && <div className="field-error">{errors.phone}</div>}</div>
              <div className="field full"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} />{errors.email && <div className="field-error">{errors.email}</div>}</div>
              <div className="field full"><label htmlFor="location">Exact delivery location</label><textarea id="location" name="location" autoComplete="street-address" placeholder="Kindly share your exact location" aria-invalid={!!errors.location} />{errors.location && <div className="field-error">{errors.location}</div>}</div>
            </div>
            <button className="btn btn-primary submit-btn" type="submit" disabled={submitting || orderSaved}>{orderSaved ? "Order saved — contact the store" : submitting ? "Submitting Order..." : <>Order now · {formatNpr(total)}</>}</button>
            <div className="checkout-assurance"><span><ShieldCheck size={14} /> One-year warranty</span><span><PackageCheck size={14} /> Phone confirmation</span><span><Truck size={14} /> Free Nepal delivery</span></div>
          </form>

          <aside className="summary-card">
            <h2>Order summary</h2>
            <div className="summary-product">
              <div className="summary-image"><Image src={product.image} alt={product.shortName} fill sizes="90px" /></div>
              <div><h3>{product.name}</h3><p>{product.finish}</p><Link href="/#collection" style={{ color: "#8a6321", fontSize: 11, textDecoration: "underline" }}>Change finish</Link></div>
            </div>
            <div className="summary-lines">
              <div className="summary-line"><span>Price per piece</span><strong>{formatNpr(product.offerPrice)}</strong></div>
              <div className="summary-line"><span>Quantity</span><div className="qty" style={{ height: 34 }}><button type="button" style={{ color: "#171512", width: 34 }} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button><span style={{ minWidth: 25 }}>{quantity}</span><button type="button" style={{ color: "#171512", width: 34 }} onClick={() => setQuantity((q) => Math.min(5, q + 1))}>+</button></div></div>
              <div className="summary-line"><span>Delivery across Nepal</span><strong style={{ color: "#34704a" }}>FREE</strong></div>
              <div className="summary-line"><span>Discount</span><strong>10% OFF</strong></div>
              <div className="summary-line total"><span>Total</span><span>{formatNpr(total)}</span></div>
            </div>
            <div className="cod-box"><WalletCards size={24} /><div><strong>Cash on Delivery</strong><small>Pay in cash when your guitar arrives.</small></div></div>
            <p style={{ color: "#777066", fontSize: 11, lineHeight: 1.6, marginTop: 20 }}><Check size={13} style={{ display: "inline", marginRight: 5 }} />A representative will call to confirm model specifications, availability, accessories, and the included one-year warranty before dispatch.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
