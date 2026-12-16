import nodemailer from "nodemailer";
import type { CompleteOrder } from "@/lib/order-schema";
import { formatNpr } from "@/lib/catalog";
import { supportPhone, supportPhoneDisplay } from "@/lib/site-config";

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;",
}[character] ?? character));

function emailShell(brand: string, heading: string, preheader: string, content: string) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>${heading}</title></head>
  <body style="margin:0;background:#eeeae2;font-family:Arial,sans-serif;color:#171512;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eeeae2;padding:24px 10px;"><tr><td align="center">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border-collapse:collapse;">
  <tr><td style="background:#111111;padding:25px 34px;color:#f5f1e8;font-family:Georgia,serif;font-size:20px;letter-spacing:1px;">${brand} <span style="color:#d4a64a;">◆</span></td></tr>
  <tr><td style="padding:36px 34px 12px;"><div style="color:#9a732d;text-transform:uppercase;font-size:11px;font-weight:bold;letter-spacing:2px;">Order update</div><h1 style="font-family:Georgia,serif;font-size:34px;font-weight:normal;line-height:1.15;margin:12px 0 0;">${heading}</h1></td></tr>
  <tr><td style="padding:12px 34px 36px;">${content}</td></tr>
  <tr><td style="background:#111111;padding:21px 34px;color:#8e8980;font-size:11px;line-height:1.6;">${brand} · Premium electric guitars · Nepal</td></tr>
  </table></td></tr></table></body></html>`;
}

const row = (label: string, value: string, bold = false) => `<tr><td style="padding:9px 0;color:#726c62;font-size:13px;border-bottom:1px solid #eee9df;">${label}</td><td align="right" style="padding:9px 0;color:#171512;font-size:13px;border-bottom:1px solid #eee9df;${bold ? "font-weight:bold;" : ""}">${value}</td></tr>`;

export async function sendOrderEmails(order: CompleteOrder) {
  const brand = escapeHtml(process.env.BRAND_NAME?.trim() || "The Guitar House");
  const businessEmail = required("BUSINESS_EMAIL");
  const from = required("EMAIL_FROM");
  const host = required("SMTP_HOST");
  const port = Number(required("SMTP_PORT"));
  const user = required("SMTP_USER");
  const pass = required("SMTP_PASS");
  if (!Number.isInteger(port)) throw new Error("SMTP_PORT must be a valid number");

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const orderId = escapeHtml(order.orderId);
  const productName = escapeHtml(order.productName);
  const customerName = escapeHtml(order.fullName);
  const businessContent = `
    <p style="color:#625d55;font-size:15px;line-height:1.7;">A new Cash on Delivery order has been received.</p>
    <div style="background:#f7f3eb;border-left:4px solid #d4a64a;padding:15px 17px;margin:22px 0;font-weight:bold;color:#5c3828;">Please call the customer soon to confirm this order.</div>
    <h2 style="font:22px Georgia,serif;margin:28px 0 8px;">Order details</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    ${row("Order ID", orderId, true)}${row("Date & time", escapeHtml(order.dateTime))}${row("Status", '<span style="background:#f3e2bd;color:#694b15;padding:4px 8px;border-radius:12px;font-weight:bold;">New Order</span>')}
    </table><h2 style="font:22px Georgia,serif;margin:28px 0 8px;">Customer</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    ${row("Name", customerName)}${row("Phone", escapeHtml(order.phone))}${row("Email", escapeHtml(order.email))}${row("Exact location", escapeHtml(order.location))}
    </table><h2 style="font:22px Georgia,serif;margin:28px 0 8px;">Product & payment</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    ${row("Product", productName)}${row("Quantity", String(order.quantity))}${row("Price per piece", formatNpr(order.pricePerPiece))}${row("Total", formatNpr(order.totalPrice), true)}${row("Payment method", order.paymentMethod)}
    </table>`;

  const customerContent = `
    <p style="color:#625d55;font-size:15px;line-height:1.7;">Hi ${customerName},</p><p style="color:#625d55;font-size:15px;line-height:1.7;">Thank you for your order. We have received it successfully and are getting it ready for confirmation.</p>
    <div style="background:#f7f3eb;padding:20px;margin:24px 0;"><div style="color:#8b692b;text-transform:uppercase;font-size:10px;font-weight:bold;letter-spacing:2px;margin-bottom:8px;">Order ID</div><div style="font-size:18px;font-weight:bold;">${orderId}</div></div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${row("Product", productName)}${row("Quantity", String(order.quantity))}${row("Total price", formatNpr(order.totalPrice), true)}${row("Payment method", order.paymentMethod)}</table>
    <div style="border:1px solid #e5dccb;padding:18px;margin:26px 0;color:#5c3828;font-size:14px;line-height:1.6;"><strong>What happens next?</strong><br>Our sales representative will call you soon to confirm your order.</div>
    <p style="color:#625d55;font-size:14px;line-height:1.7;">Questions? Reply to this email or call us at <a href="tel:${escapeHtml(supportPhone)}" style="color:#8b692b;">${escapeHtml(supportPhoneDisplay)}</a>.</p><p style="color:#625d55;font-size:14px;line-height:1.7;">Thank you,<br><strong>${brand}</strong></p>`;

  const [businessResult, customerResult] = await Promise.allSettled([
    transporter.sendMail({ from, to: businessEmail, replyTo: order.email, subject: `New Product Order Received - ${order.orderId}`, html: emailShell(brand, "New order received", `New order ${order.orderId}`, businessContent) }),
    transporter.sendMail({ from, to: order.email, replyTo: businessEmail, subject: `Your Order Has Been Received - ${brand}`, html: emailShell(brand, "Thank you for your order!", `We received order ${order.orderId}`, customerContent) }),
  ]);

  if (businessResult.status === "rejected" || customerResult.status === "rejected") {
    const failed = [businessResult, customerResult].filter((result) => result.status === "rejected").map((result) => result.reason instanceof Error ? result.reason.message : "Unknown mail error");
    console.error("Order email delivery failed", { orderId: order.orderId, errors: failed });
    throw new Error("The order was saved, but one or more notification emails could not be delivered.");
  }
}
