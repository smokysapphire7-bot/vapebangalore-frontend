export const SITE = {
  name: "VapeBangalore",
  url: "https://vapebangalore.com",
  tagline: "Premium Vape Delivery to All 28 States | 2-5 Days Courier",
  description: "Buy vapes in Bangalore with 30-45 min delivery. Elfbar, Lost Mary, Caliburn, ZYN, Nasty and more. 100% original products. Discreet delivery across 125+ areas. Order on WhatsApp.",
  phone: "+916282878843",
  email: "hello@vapebangalore.com",
  address: {
    city: "Bangalore",
    state: "Karnataka",
    country: "IN",
    region: "IN-KA",
  },
  geo: {
    lat: 12.9716,
    lng: 77.5946,
  },
  openingHours: "Mo-Su 10:00-22:00",
  priceRange: "₹₹",
};

export const WHATSAPP = {
  number: "916282878843",
  url: "https://wa.me/916282878843",
  availabilityLink: (productName: string) => {
    const msg = encodeURIComponent(
      `Hi, I am checking availability for ${productName} in Bangalore. Is it back in stock? When can I expect it?`
    );
    return `https://wa.me/916282878843?text=${msg}`;
  },
  orderLink: (productName?: string, flavour?: string) => {
    const base = "https://wa.me/916282878843";
    const greetings = ["Hi", "Hey", "Hello", "Hi there"];
    const names = ["Team VB", "team", "there"];
    const confirmPhrases = [
      "Please confirm availability and delivery time in Bangalore.",
      "Can you confirm if this is available in Bangalore?",
      "Let me know the availability and ETA in Bangalore.",
      "Please check availability and confirm delivery to Bangalore.",
      "How soon can this be delivered in Bangalore?",
    ];
    const listPhrases = [
      "Hey Team VB, I want to place an order. Please share your current menu.",
      "Can I see your product list? I'm texting from my location.",
      "I'd like to order a product. What options are available?",
      "Please share your menu. Ordering from my area.",
    ];
    const r = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const greeting = `${r(greetings)} ${r(names)}`;
    const confirm = r(confirmPhrases);
    if (productName) {
      const msg = flavour
        ? `${greeting}, I want to order ${productName} — ${flavour} flavour. ${confirm}`
        : `${greeting}, I want to order ${productName}. ${confirm}`;
      return `${base}?text=${encodeURIComponent(msg)}`;
    }
    return `${base}?text=${encodeURIComponent(`${greeting}, ${r(listPhrases)}`)}`;
  },
};

export const DELIVERY = {
  time: "2-5 days",
  promise: "Secure courier delivery to all 28 states, major IT hubs & all India pin codes in 2-5 days",
  lateNight: "Orders processed daily with tracking",
};

export function isLateNight(): boolean {
  const hour = new Date().getHours();
  return hour >= 22 || hour < 2;
}
