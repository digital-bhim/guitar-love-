# The Guitar House — Cash on Delivery funnel

A production-ready Next.js sales funnel for electric guitars in Nepal. It includes a conversion-focused landing page, server-authoritative checkout, a thank-you page, Google Sheets order capture, and two responsive HTML email notifications.

## Recommended stack

- **Next.js App Router + TypeScript** for the storefront and secure `/api/order` backend in one Vercel deployment.
- **Tailwind CSS** with a small custom design system for responsive styling.
- **Zod** for server-side order validation.
- **Google Sheets API** with a service account for order storage.
- **Nodemailer + SMTP** for business and customer email notifications.

The customer never submits a trusted price. Checkout sends the selected catalog ID, quantity, and delivery details to `/api/order`. The server validates the request, finds the price in `lib/catalog.ts`, calculates the total, generates an order ID and Nepal timestamp, saves the row, sends both emails, and returns the confirmed summary. The browser redirects only after a successful response.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add the credentials described below.

3. Start the project:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, such as `https://your-domain.com` |
| `NEXT_PUBLIC_SUPPORT_PHONE` | Click-to-call number, preferably in international format |
| `NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY` | Human-readable version of the support number |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Public customer-support email shown on the website |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Full Instagram profile URL; omit it to hide the link |
| `BUSINESS_EMAIL` | Inbox receiving new-order notifications (`digitaltamang51@gmail.com`) |
| `EMAIL_FROM` | Verified sender, e.g. `The Guitar House <digitaltamang51@gmail.com>` |
| `BRAND_NAME` | Name displayed in emails |
| `GOOGLE_SHEET_ID` | ID between `/d/` and `/edit` in the Sheet URL |
| `GOOGLE_SHEET_TAB_NAME` | Orders tab name, for example `Orders` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Google service account email |
| `GOOGLE_PRIVATE_KEY` | Service account private key with line breaks represented as `\n` |
| `SMTP_HOST` | SMTP server, e.g. `smtp.gmail.com` |
| `SMTP_PORT` | Usually `465` for secure Gmail SMTP or `587` for STARTTLS |
| `SMTP_USER` | SMTP account username/email |
| `SMTP_PASS` | SMTP password; for Gmail, use an App Password |
| `EMAIL_SERVICE_API_KEY` | Reserved for a future API-based mail provider; SMTP is used now |
| `FRONTEND_URL` | Exact allowed production origin, e.g. `https://your-domain.com` |

Never commit `.env.local`. On Vercel, add these under **Project Settings → Environment Variables**. When pasting `GOOGLE_PRIVATE_KEY` into Vercel, it may contain real line breaks or escaped `\n`; the server supports escaped line breaks.

## Create the Google Sheet

1. Create a spreadsheet in Google Sheets.
2. You may create a tab named `Orders` (or match `GOOGLE_SHEET_TAB_NAME`). If it does not exist, the API creates it automatically. It also writes the header when row 1 is empty. The columns are:

   `Order ID`, `Date & Time`, `Customer Name`, `Phone Number`, `Email Address`, `Exact Location`, `Product Name`, `Quantity`, `Price Per Piece`, `Total Price`, `Payment Method`, `Order Status`, `Notes`

3. The API automatically applies the premium black-and-gold header, consistent soft-yellow order rows, filters, a frozen header, hidden gridlines, readable column widths, Nepal timezone, elegant date formatting, and NPR currency formatting.
4. Column L automatically receives a color-coded dropdown with these statuses:

   - New Order
   - Order Confirmed
   - Order Ongoing
   - Delivered
   - Cancelled

5. Copy the Sheet ID from `https://docs.google.com/spreadsheets/d/SHEET_ID/edit`.

### Create Google credentials

1. Open Google Cloud Console, create/select a project, and enable the **Google Sheets API**.
2. Go to **IAM & Admin → Service Accounts**, create a service account, then create a JSON key.
3. Copy `client_email` to `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `private_key` to `GOOGLE_PRIVATE_KEY`.
4. In Google Sheets, click **Share** and give the service account email **Editor** access. Without this share, appends will fail with a permission error.

## Configure Gmail SMTP

For Gmail, enable 2-Step Verification on the sending account and create a Google **App Password**. Use:

```env
BUSINESS_EMAIL=digitaltamang51@gmail.com
EMAIL_FROM="The Guitar House <digitaltamang51@gmail.com>"
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=digitaltamang51@gmail.com
SMTP_PASS=your-16-character-app-password
BRAND_NAME=The Guitar House
```

Do not use the normal Gmail password. Google Workspace administrators may need to permit App Passwords or provide an approved SMTP relay.

## Test the complete order flow

1. Use a test Google Sheet and your own customer email address.
2. Ensure all variables are present, then run `npm run dev`.
3. Select a finish and quantity, open checkout, and confirm the product, price per piece, and total are prefilled.
4. Try invalid data and confirm inline messages appear without a redirect.
5. Submit valid details and check all four outcomes:

   - A new row appears in the Sheet with a unique order ID and `New Order` status.
   - The business inbox receives the ecommerce-style notification.
   - The customer inbox receives the order confirmation.
   - The browser opens `/thank-you` with the confirmed product, quantity, total, and Cash on Delivery method.

6. Run production checks:

   ```bash
   npm run lint
   npm run build
   npm start
   ```

If Sheets succeeds but an email fails, the API returns a clear error and logs the mail failure with the order ID. Check the Sheet before retrying that test to avoid adding a second order.

## Deploy to Vercel

1. Push the project to a Git repository and import it at Vercel.
2. Keep the detected framework as **Next.js** and the standard build command `npm run build`.
3. Add every required environment variable for Production (and Preview if needed).
4. Set both `NEXT_PUBLIC_SITE_URL` and `FRONTEND_URL` to the final HTTPS origin without a trailing slash.
5. Deploy, then run the complete test above using the production URL.

## Editing products and content

- Prices, orderable finishes, gallery images, benefits, and FAQs: `lib/catalog.ts`
- Landing page layout and copy: `components/product-landing.tsx`
- Checkout experience: `components/checkout-form.tsx`
- Email templates: `lib/server/email.ts`
- Theme and responsive design: `app/globals.css`

The supplied images are stored as optimized high-quality PNG files. Next.js serves AVIF/WebP derivatives where the browser supports them while retaining the PNG originals.
