export const businesses = [
  {
    id: 'restaurant',
    label: 'Restaurant',
    name: 'SSAMJANG Korean Restaurant',
    established: 'March 2020',
    blurb: 'SSAMJANG Korean Restaurant specializes in both authentic, individually ordered Korean dishes and an all-you-can-eat samgyupsal experience.',
    accent: '#ff8c72',
    hours: 'TODO',
    address: 'TODO',
    contact: 'TODO',
    priceNote: 'TODO',
    mapLink: 'TODO',
    highlights: ['TODO'],
    photos: ['/photos/cover-restaurant.webp'],
  },
  {
    id: 'express',
    label: 'Express',
    name: 'SSAMJANG Express',
    established: 'March 2022',
    blurb: 'SSAMJANG Express offers fast-service, authentic Korean meals and snacks that are freshly prepared and affordable.',
    accent: '#f1ce72',
    hours: 'TODO',
    address: 'TODO',
    contact: 'TODO',
    priceNote: 'TODO',
    mapLink: 'TODO',
    highlights: ['TODO'],
    photos: ['/photos/cover-express.webp'],
  },
  {
    id: 'mart',
    label: 'Mart',
    name: 'SSAMJANG Express Mart',
    established: 'December 2023',
    blurb: 'SSAMJANG Express Mart is a unique Korean snack bar and grocery store that offers prepared meals, snacks, and essentials within an authentic Hanok-style setting. (Hanok is the traditional Korean house.)',
    accent: '#e3bb8c',
    hours: 'TODO',
    address: 'TODO',
    contact: 'TODO',
    priceNote: 'TODO',
    mapLink: 'TODO',
    highlights: [],
    photos: ['/photos/cover-mart.webp'],
  },
];

const galleryMix = ['restaurant', 'restaurant', 'express', 'express', 'mart'];
const galleryFiles = typeof __BUSINESS_GALLERY_PHOTOS__ === 'undefined' ? [] : __BUSINESS_GALLERY_PHOTOS__;

export const galleryPhotos = galleryMix.map((business, index) => {
  const slot = galleryMix.slice(0, index).filter(id => id === business).length;
  const filename = galleryFiles.filter(file => file.toLowerCase().startsWith(business + '-'))[slot];
  return {
    id: `${business}-${slot + 1}`,
    business,
    src: filename ? `/photos/${encodeURIComponent(filename)}` : null,
    caption: businesses.find(item => item.id === business).name,
  };
});

export const site = {
  brand: 'SSAMJANG',
  businesses,
  hours: '',
  tiers: [],
  banchan: [
    { id: 'kimchi', name: 'Kimchi' },
    { id: 'garlic', name: 'Garlic' },
    { id: 'ssamjang', name: 'Ssamjang' },
    { id: 'green-onion', name: 'Green onion salad' },
    { id: 'radish', name: 'Pickled radish' },
  ],
  menu: [],
  branches: [],
};

export const formatPrice = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
}).format;
