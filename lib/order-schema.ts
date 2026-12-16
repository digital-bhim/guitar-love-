import { z } from "zod";
import { getEmailTypoSuggestion } from "@/lib/email-validation";

const customerEmailSchema = z.string().trim().pipe(z.email("Enter a valid email address.")).superRefine((email, context) => {
  const suggestion = getEmailTypoSuggestion(email);
  if (suggestion) {
    context.addIssue({
      code: "custom",
      message: `This email domain looks misspelled. Did you mean ${suggestion}?`,
    });
  }
});

export const orderRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  phone: z.string().trim().regex(/^(?:\+977[- ]?)?9\d{9}$/, "Enter a valid Nepal mobile number, such as 9841186218."),
  email: customerEmailSchema,
  location: z.string().trim().min(5, "Please share your exact delivery location.").max(500),
  productId: z.enum(["cherry", "blue"]),
  quantity: z.coerce.number().int().min(1).max(5),
});

export type OrderRequest = z.infer<typeof orderRequestSchema>;

export type CompleteOrder = OrderRequest & {
  orderId: string;
  createdAt: string;
  dateTime: string;
  productName: string;
  pricePerPiece: number;
  totalPrice: number;
  paymentMethod: "Cash On Delivery";
  orderStatus: "New Order";
  notes: "";
};
