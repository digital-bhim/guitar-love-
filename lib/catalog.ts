import { supportPhoneDisplay } from "@/lib/site-config";

export const products = {
  cherry: {
    id: "cherry",
    name: "Electric Guitar — Cherry Red",
    shortName: "Cherry Red",
    regularPrice: 25_000,
    offerPrice: 22_500,
    image: "/images/cherry-studio.png",
    finish: "Vintage cherry gloss",
  },
  blue: {
    id: "blue",
    name: "Electric Guitar — Metallic Blue",
    shortName: "Metallic Blue",
    regularPrice: 50_000,
    offerPrice: 45_000,
    image: "/images/metallic-blue.png",
    finish: "Deep metallic blue",
  },
} as const;

export type ProductId = keyof typeof products;

export const isProductId = (value: string): value is ProductId => value in products;

export const formatNpr = (amount: number) => `NPR ${amount.toLocaleString("en-NP")}`;

export const gallery = [
  { src: "/images/cherry-studio.png", alt: "Cherry red semi-hollow electric guitar in a warm recording studio" },
  { src: "/images/metallic-blue.png", alt: "Metallic blue electric guitar on a dark blue background" },
  { src: "/images/sage-classic.png", alt: "Sage green classic electric guitar" },
  { src: "/images/midnight-v.png", alt: "Black V-style electric guitar with red stage lighting" },
  { src: "/images/sunburst-classic.png", alt: "Sunburst electric guitar in dramatic amber lighting" },
] as const;

export const benefits = [
  ["Premium design", "Distinctive finishes made to look as good at home as they do on stage."],
  ["Expressive sound", "Explore a broad palette of tones and begin shaping your signature sound."],
  ["Comfortable playability", "Designed for enjoyable practice, creative sessions, and confident performance."],
  ["Versatile styles", "A musical companion for rock, blues, jazz, pop, and everything between."],
  ["Room to grow", "A considered choice for new players and experienced musicians alike."],
  ["Easy ordering", "10% off, free delivery across Nepal, and payment on delivery."],
] as const;

export const faqs = [
  ["Is this electric guitar suitable for beginners?", "Yes. Our team can help beginners and experienced guitarists choose a model that matches their skill level, musical preferences, and budget."],
  ["What colors are available?", "Cherry Red and Metallic Blue are our featured finishes, subject to availability."],
  ["What is the price of the electric guitar?", "Regular prices range from NPR 25,000 to NPR 50,000. With the current 10% offer, prices range from NPR 22,500 to NPR 45,000."],
  ["Do you provide free delivery across Nepal?", "Yes. Delivery is free across Nepal. Our team will confirm the estimated delivery time after you place your order."],
  ["Is Cash on Delivery available?", "Yes. You can pay in cash when your guitar arrives. No advance payment is required."],
  ["Does the guitar come with a warranty and accessories?", `Yes. The guitar includes a one-year warranty. Included accessories depend on the selected model; please call ${supportPhoneDisplay} to confirm the package contents.`],
  ["How can I place an order?", "Choose a finish and quantity, select Order Now, and enter your delivery details. A representative will call to confirm the order."],
] as const;
