export const site = {
  brand: 'SSAMJANG EXPRESS',
  tagline: 'Korean BBQ, hot off the grill.',
  description: 'Gather around the grill and build your perfect bite.',
  hours: 'Daily, 11 AM–10 PM',
  tiers: [
    { name: 'Pork Unlimited', price: 499, detail: 'Pork belly, rice, and refillable banchan.' },
    { name: 'Pork & Beef Unlimited', price: 699, detail: 'Everything in Pork Unlimited, plus sliced beef.' },
    { name: 'Premium Unlimited', price: 899, detail: 'Pork, beef, and a rotating selection of premium cuts.' },
  ],
  banchan: [
    { id: 'kimchi', name: 'Kimchi' },
    { id: 'garlic', name: 'Garlic' },
    { id: 'ssamjang', name: 'Ssamjang' },
    { id: 'green-onion', name: 'Green onion salad' },
    { id: 'radish', name: 'Pickled radish' },
  ],
  menu: [
    { name: 'Samgyeopsal', image: '/food/samgyeopsal.webp', category: 'Grill', detail: 'Thick-cut pork belly for the tabletop grill.' },
    { name: 'Bulgogi', image: '/food/bulgogi.webp', category: 'Grill', detail: 'Thinly sliced beef in a sweet soy marinade.' },
    { name: 'Kimchi', image: '/food/kimchi.webp', category: 'Sides', detail: 'Fermented Napa cabbage with Korean chili.' },
    { name: 'Ssam Set', image: '/food/ssam-set.webp', category: 'Sides', detail: 'Lettuce, garlic, and savory ssamjang for wrapping.' },
  ],
  branches: [
    { name: 'Quezon City', detail: '42 Ember Lane, Quezon City' },
    { name: 'Makati', detail: '18 Grill Street, Makati' },
    { name: 'Pasig', detail: '76 Ssam Avenue, Pasig' },
  ],
};

export const formatPrice = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
}).format;
