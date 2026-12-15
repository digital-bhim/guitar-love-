import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { products } from "@/lib/catalog";
import { orderRequestSchema, type CompleteOrder } from "@/lib/order-schema";
import { saveOrderToSheet } from "@/lib/server/google-sheets";
import { sendOrderEmails } from "@/lib/server/email";

export const runtime = "nodejs";

function makeOrderId() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `GH-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function isAllowedOrigin(request: NextRequest) {
  const configured = process.env.FRONTEND_URL?.replace(/\/$/, "");
  const origin = request.headers.get("origin")?.replace(/\/$/, "");
  return !configured || !origin || origin === configured;
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) return NextResponse.json({ error: "This request origin is not allowed." }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = orderRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please correct the highlighted fields.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const product = products[parsed.data.productId];
    const now = new Date();
    const dateTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "medium",
    }).format(now);
    const order: CompleteOrder = {
      ...parsed.data,
      orderId: makeOrderId(),
      createdAt: now.toISOString(),
      dateTime: `${dateTime} (Nepal Time)`,
      productName: product.name,
      pricePerPiece: product.offerPrice,
      totalPrice: product.offerPrice * parsed.data.quantity,
      paymentMethod: "Cash On Delivery",
      orderStatus: "New Order",
      notes: "",
    };

    await saveOrderToSheet(order);
    await sendOrderEmails(order);

    return NextResponse.json({
      success: true,
      order: { orderId: order.orderId, productName: order.productName, quantity: order.quantity, totalPrice: order.totalPrice, paymentMethod: order.paymentMethod },
    }, { status: 201 });
  } catch (error) {
    console.error("Order submission failed", error);
    const message = error instanceof Error && error.message.startsWith("The order was saved")
      ? error.message
      : "We could not submit your order right now. Please try again or call 0533783526.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
