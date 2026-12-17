"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Guitar,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  WalletCards,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { benefits, faqs, formatNpr, gallery, products, type ProductId } from "@/lib/catalog";

const benefitIcons = [Sparkles, Zap, Guitar, Headphones, PackageCheck, WalletCards];

export function ProductLanding() {
  const [activeImage, setActiveImage] = useState(0);
  const [productId, setProductId] = useState<ProductId>("cherry");
  const [quantity, setQuantity] = useState(1);
  const product = products[productId];
  const checkoutHref = `/checkout?product=${productId}&quantity=${quantity}`;

  const showImage = (index: number) => {
    const next = (index + gallery.length) % gallery.length;
    setActiveImage(next);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Crafted for your next chapter</span>
          <h1 className="display">Find your sound.<br /><em>Own the stage.</em></h1>
          <p className="lead">From your first chord to your next live set, discover an electric guitar that reflects your sound, style, and ambition.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href={checkoutHref}>Purchase now <ArrowRight size={16} /></Link>
            <a className="btn btn-outline" href="#collection">Explore the collection</a>
          </div>
          <div className="hero-proof">
            <span className="proof-item"><Truck size={20} /> Free Nepal delivery</span>
            <span className="proof-item"><WalletCards size={20} /> Cash on Delivery</span>
            <span className="proof-item"><Headphones size={20} /> Personal support</span>
          </div>
        </div>
        <div className="hero-art">
          <Image src="/images/sunburst-classic.png" alt="Premium sunburst electric guitar" fill priority sizes="(max-width: 900px) 100vw, 50vw" />
          <div className="offer-stamp"><strong>10%</strong><span>OFF + FREE<br />DELIVERY</span></div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Shopping benefits">
        <div className="trust-item"><WalletCards size={28} /><div><strong>Cash on Delivery</strong><small>Pay when it arrives</small></div></div>
        <div className="trust-item"><Truck size={28} /><div><strong>Free delivery</strong><small>Anywhere in Nepal</small></div></div>
        <div className="trust-item"><Clock3 size={28} /><div><strong>Fast confirmation</strong><small>We call after ordering</small></div></div>
        <div className="trust-item"><ShieldCheck size={28} /><div><strong>Human support</strong><small>Help choosing your model</small></div></div>
      </section>

      <section className="showcase" id="collection">
        <div className="section-shell product-grid">
          <div>
            <div className="gallery-main">
              <Image key={gallery[activeImage].src} src={gallery[activeImage].src} alt={gallery[activeImage].alt} fill sizes="(max-width: 900px) 100vw, 55vw" />
              <button className="gallery-arrow left" onClick={() => showImage(activeImage - 1)} aria-label="Previous image"><ChevronLeft /></button>
              <button className="gallery-arrow right" onClick={() => showImage(activeImage + 1)} aria-label="Next image"><ChevronRight /></button>
              <span className="gallery-count">{String(activeImage + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}</span>
            </div>
            <div className="thumbs">
              {gallery.map((image, index) => (
                <button key={image.src} className={`thumb ${index === activeImage ? "active" : ""}`} onClick={() => showImage(index)} aria-label={`View image ${index + 1}`}>
                  <Image src={image.src} alt="" fill sizes="100px" />
                </button>
              ))}
            </div>
          </div>

          <div className="product-info">
            <span className="eyebrow">The signature collection</span>
            <h2 className="section-title">Electric guitars with <em>presence.</em></h2>
            <div className="rating"><span>Designed for musicians across Nepal</span></div>
            <p className="lead">Premium finishes, expressive character, and a comfortable playing experience—ready for practice, recording, and performance.</p>

            <div className="variant-tabs" aria-label="Choose a finish">
              {(Object.values(products) as (typeof products)[ProductId][]).map((item) => (
                <button key={item.id} onClick={() => setProductId(item.id)} className={`variant-tab ${productId === item.id ? "active" : ""}`}>
                  <strong>{item.shortName}</strong><small>{item.finish}</small>
                </button>
              ))}
            </div>

            <div className="price-row">
              <span className="current-price">{formatNpr(product.offerPrice)}</span>
              <span className="old-price">{formatNpr(product.regularPrice)}</span>
              <span className="save-pill">SAVE 10%</span>
            </div>
            <ul className="benefit-list">
              <li><CircleCheck size={17} /> Premium, stage-ready finish</li>
              <li><CircleCheck size={17} /> Versatile for rock, blues, pop, and jazz</li>
              <li><CircleCheck size={17} /> Suitable for growing and experienced players</li>
              <li><CircleCheck size={17} /> Free delivery across Nepal</li>
              <li><CircleCheck size={17} /> One-year warranty included</li>
            </ul>
            <div className="order-controls">
              <div className="qty" aria-label="Quantity selector">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(5, q + 1))} aria-label="Increase quantity">+</button>
              </div>
              <Link className="btn btn-primary" href={checkoutHref}>Order now <ArrowRight size={16} /></Link>
            </div>
            <div className="total-line"><span>Your total</span><strong>{formatNpr(product.offerPrice * quantity)}</strong></div>
            <p className="fine-print">No advance payment · Free delivery across Nepal · One-year warranty · Model specifications and accessories are confirmed before dispatch.</p>
          </div>
        </div>
      </section>

      <section className="benefits-section" id="why-us">
        <div className="section-shell">
          <div className="section-head">
            <div><span className="eyebrow">Why The Guitar House</span><h2 className="section-title">More than an instrument.<br /><em>Your creative voice.</em></h2></div>
            <p>Every player deserves an instrument that invites them back, day after day. Start your journey with a guitar selected around you.</p>
          </div>
          <div className="benefit-cards">
            {benefits.map(([title, copy], index) => {
              const Icon = benefitIcons[index];
              return <article className="benefit-card" key={title}><Icon className="benefit-icon" size={29} /><h3>{title}</h3><p>{copy}</p></article>;
            })}
          </div>
          <div className="benefits-cta"><Link className="btn btn-primary" href={checkoutHref}>Buy your guitar <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      <section className="testimonials" id="reviews">
        <div className="section-shell">
          <div className="section-head"><div><span className="eyebrow">Player stories</span><h2 className="section-title">Loved from the <em>first chord.</em></h2></div><p>Demo testimonials for layout preview. Replace these with verified customer feedback before launch.</p></div>
          <div className="review-grid">
            <article className="review-card"><span className="quote">“</span><blockquote>The guitar looks absolutely stunning. I love the Cherry Red finish, and playing it makes my daily practice more enjoyable.</blockquote><div className="reviewer"><strong>Suman K.</strong>Kathmandu · Cherry Red</div></article>
            <article className="review-card"><span className="quote">“</span><blockquote>This is my first electric guitar. The team helped me choose the right model within my budget.</blockquote><div className="reviewer"><strong>Anisha T.</strong>Lalitpur · First-time player</div></article>
          </div>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="section-shell faq-wrap">
          <div className="faq-title"><span className="eyebrow">Good to know</span><h2 className="section-title">Frequently asked <em>questions.</em></h2></div>
          {faqs.map(([question, answer], index) => <details className="faq-item" key={question} open={index === 0}><summary>{question}<span>＋</span></summary><p>{answer}</p></details>)}
        </div>
      </section>

      <section className="final-cta">
        <div><span className="eyebrow" style={{ justifyContent: "center" }}>Your sound is waiting</span><h2 className="section-title">Start playing the music<br />only <em>you</em> can make.</h2><p>Save 10% today and enjoy free delivery anywhere in Nepal. Pay only when your guitar arrives.</p><Link className="btn btn-primary" href={checkoutHref}>Purchase now <ArrowRight size={16} /></Link></div>
      </section>
    </>
  );
}
