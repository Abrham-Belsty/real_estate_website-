export const formatETB = (amount) => {
  if (amount === undefined || amount === null) return '—';
  return `${Number(amount).toLocaleString('en-ET')} ETB`;
};

export const formatNumber = (n) => Number(n).toLocaleString('en-ET');

export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Oromia',
  'Amhara',
  'Tigray',
  'SNNPR',
  'Somali',
  'Afar',
  'Benishangul-Gumuz',
  'Gambela',
  'Harari',
  'Dire Dawa',
  'Sidama',
  'South West Ethiopia',
];

export const CITIES_BY_REGION = {
  'Addis Ababa': ['Addis Ababa'],
  'Oromia': ['Adama', 'Jimma', 'Bishoftu', 'Shashamane', 'Nekemte', 'Ambo', 'Asella', 'Bale Robe'],
  'Amhara': ['Bahir Dar', 'Gondar', 'Dessie', 'Debre Birhan', 'Debre Markos', 'Woldia'],
  'Tigray': ['Mekelle', 'Axum', 'Adwa', 'Shire', 'Adigrat'],
  'SNNPR': ['Hawassa', 'Arba Minch', 'Wolaita Sodo', 'Dilla', 'Hosaena'],
  'Somali': ['Jigjiga', 'Gode', 'Kebri Dahar'],
  'Afar': ['Semera', 'Asaita', 'Dubti'],
  'Benishangul-Gumuz': ['Assosa', 'Metekel', 'Kamashi'],
  'Gambela': ['Gambela', 'Itang'],
  'Harari': ['Harar'],
  'Dire Dawa': ['Dire Dawa'],
  'Sidama': ['Hawassa'],
  'South West Ethiopia': ['Bonga', 'Mizan Teferi'],
};

export const PROPERTY_TYPES = [
  { value: 'villa', label: 'Villa' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
];

export const PROPERTY_STATUSES = [
  { value: 'for_sale', label: 'For Sale' },
  { value: 'for_rent', label: 'For Rent' },
  { value: 'sold', label: 'Sold' },
];

export const AMENITIES_LIST = [
  'Parking', 'Swimming Pool', 'Gym', 'Security', 'Generator',
  'Water Tank', 'Garden', 'Balcony', 'Elevator', 'CCTV',
  'Internet', 'Furnished', 'Air Conditioning', 'Solar Power',
];
