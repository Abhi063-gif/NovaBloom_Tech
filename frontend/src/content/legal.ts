export type LegalDoc = { title: string; text: string; sections: { h: string; p: string }[]; updated?: string };

export const legal: Record<"privacy-policy" | "terms" | "cookie-policy", LegalDoc> = {
  "privacy-policy": {
    title: "Privacy policy", text: "How we collect, use and protect your information.",
    sections: [
      { h: "1. Information we collect", p: "We collect details you submit through our forms, such as name, email, phone and project information, along with basic analytics data." },
      { h: "2. How we use it", p: "We use your information to respond to enquiries, deliver services, send requested updates and improve our website." },
      { h: "3. Cookies", p: "We use essential and analytics cookies. You can decline non-essential cookies in the banner at any time." },
      { h: "4. Your rights", p: "You can request access, correction or deletion of your personal data at any time by contacting us." },
      { h: "5. Contact", p: "Questions about this policy? Email admin@novabloomtech.in." },
    ],
  },
  terms: {
    title: "Terms", text: "Last updated 10 Dec 2026 · The agreement between you and NovaBloom.", updated: "2026-12-10",
    sections: [
      { h: "1. Services", p: "We provide web development, SEO, AEO and social media services as described in each written proposal." },
      { h: "2. Payment", p: "Invoices are due within 14 days unless stated otherwise. Monthly plans bill in advance." },
      { h: "3. Ownership", p: "You own all deliverables once paid in full. We may showcase the work in our portfolio." },
      { h: "4. Cancellation", p: "Monthly plans can be cancelled with 30 days’ notice. Project work is billed to the stage reached." },
      { h: "5. Liability", p: "Our liability is limited to the fees paid for the relevant service." },
    ],
  },
  "cookie-policy": {
    title: "Cookie policy", text: "How we use cookies and similar technologies.",
    sections: [
      { h: "1. What are cookies", p: "Small files stored on your device that help our site work and improve." },
      { h: "2. Cookies we use", p: "Essential cookies for the site to function, and analytics cookies to understand usage." },
      { h: "3. Your choices", p: "You can decline non-essential cookies in the banner or through your browser settings at any time." },
      { h: "4. Contact", p: "Questions? Email admin@novabloomtech.in." },
    ],
  },
};
