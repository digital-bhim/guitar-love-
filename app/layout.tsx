import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, Instagram, Music2, Phone } from "lucide-react";
import { instagramUrl, supportEmail, supportPhone, supportPhoneDisplay } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Electric Guitars in Nepal | The Guitar House",
  description: "Find your sound with premium electric guitars, 10% off, free delivery across Nepal, and Cash on Delivery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="announcement">10% OFF · FREE DELIVERY ACROSS NEPAL · CASH ON DELIVERY</div>
        <header className="site-header">
          <Link href="/" className="brand" aria-label="The Guitar House home">
            <span className="brand-mark"><Music2 size={20} /></span>
            <span>THE GUITAR <i>HOUSE</i></span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/#collection">Collection</Link>
            <Link href="/#why-us">Why us</Link>
            <Link href="/#reviews">Reviews</Link>
            <Link href="/#faq">FAQ</Link>
          </nav>
          <a className="header-call" href={`tel:${supportPhone}`}><Phone size={17} /> {supportPhoneDisplay}</a>
        </header>
        <main>{children}</main>
        <footer>
          <div className="footer-grid">
            <div>
              <div className="brand footer-brand"><span className="brand-mark"><Music2 size={20} /></span><span>THE GUITAR <i>HOUSE</i></span></div>
              <p>Premium instruments for every chapter of your musical story.</p>
            </div>
            <div><span className="footer-label">Customer care</span><a href={`tel:${supportPhone}`}><Phone size={16} /> {supportPhoneDisplay}</a><a href={`mailto:${supportEmail}`}><Headphones size={16} /> Email support</a></div>
            <div><span className="footer-label">Order with confidence</span><p>Free delivery across Nepal<br />One-year warranty<br />Cash on Delivery available</p></div>
            <div><span className="footer-label">Follow the sound</span>{instagramUrl ? <a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a> : <p>Instagram link coming soon</p>}</div>
          </div>
          <div className="copyright">© {new Date().getFullYear()} The Guitar House. All rights reserved.</div>
        </footer>
      </body>
    </html>
  );
}
