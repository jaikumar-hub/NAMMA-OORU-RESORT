import { collection, doc, writeBatch } from 'firebase/firestore';
import { db } from '../services/firebase';

export const SAMPLE_RESORTS = [
  {
    id: 'namma-oru-munnar-mist',
    name: 'Namma Oru Mist Valley Resort',
    location: 'Munnar, Kerala',
    state: 'Kerala',
    resortType: 'Hilltop Eco Resort',
    tagline: 'Emerald tea plantations wrapped in silver mountain mist',
    description:
      'Perched 5,200 feet above sea level amidst private organic tea gardens, Namma Oru Mist Valley Resort pairs heritage Kerala timber architecture with heated infinity pools, Ayurvedic spa pavilions, and farm-to-table culinary experiences.',
    priceStarting: 8500,
    rating: 4.9,
    reviewCount: 142,
    popularityScore: 98,
    featured: true,
    popular: true,
    freeWifi: true,
    parkingDetails: 'Complimentary Valet & Covered EV Charging Bays (40 vehicles)',
    swimmingPoolDetails: 'Temperature-controlled Infinity Edge Pool overlooking tea valleys (6 AM - 9 PM)',
    restaurantDetails: 'Cardamom Terrace (Multi-cuisine & Traditional Sadhya) + Tea Lounge Bar',
    amenities: [
      'Heated Infinity Pool',
      'Ayurvedic Spa',
      'Free High-Speed Wi-Fi',
      'Valet Parking & EV Charging',
      'Organic Tea Tasting',
      '24/7 Butler Concierge',
      'Bonfire Lawn'
    ],
    nearbyAttractions: [
      { name: 'Eravikulam National Park', distance: '11 km' },
      { name: 'Mattupetty Dam & Lake', distance: '8 km' },
      { name: 'Tea Museum Munnar', distance: '6 km' },
      { name: 'Top Station Viewpoint', distance: '24 km' }
    ],
    coordinates: { lat: 10.0889, lng: 77.0595 },
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'munnar-valley-suite',
        name: 'Emerald Tea Valley Suite',
        type: 'Suite',
        pricePerNight: 8500,
        maxGuests: 3,
        totalRooms: 6,
        sizeSqFt: 580,
        bedType: 'King Bed + Daybed',
        facilities: ['Private Balcony', 'Rain Shower', 'Espresso Maker', 'Heated Floors', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
        available: true
      },
      {
        id: 'munnar-plunge-villa',
        name: 'Royal Mist Private Pool Villa',
        type: 'Private Villa',
        pricePerNight: 15500,
        maxGuests: 4,
        totalRooms: 4,
        sizeSqFt: 1120,
        bedType: '2 King Beds',
        facilities: ['Heated Plunge Pool', 'Fireplace', 'Butler Service', 'Soaking Tub', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  },
  {
    id: 'namma-oru-kumarakom-lagoon',
    name: 'Namma Oru Backwater Pavilion',
    location: 'Kumarakom, Kerala',
    state: 'Kerala',
    resortType: 'Backwater Luxury Resort',
    tagline: 'Serene Vembanad Lake villas with private jetty & houseboats',
    description:
      'Set along 18 acres of lush coconut groves kissing Lake Vembanad, Namma Oru Backwater Pavilion offers tranquil waterfront villas, private sunset shikara cruises, and authentic Malabar seafood dining.',
    priceStarting: 11200,
    rating: 4.8,
    reviewCount: 118,
    popularityScore: 95,
    featured: true,
    popular: true,
    freeWifi: true,
    parkingDetails: 'Secured Private Parking + Private Boat Jetty Arrival',
    swimmingPoolDetails: '250m Winding Meandering Pool & Lagoon Plunge Deck',
    restaurantDetails: 'Vembanad Pier Seafood Grill & Toddy Shop Heritage Kitchen',
    amenities: [
      'Lagoon Meandering Pool',
      'Private Sunset Cruises',
      'Free Wi-Fi',
      'Secured Valet Parking',
      'Wellness Panchakarma Center',
      'Kayaking & Birdwatching'
    ],
    nearbyAttractions: [
      { name: 'Kumarakom Bird Sanctuary', distance: '2.5 km' },
      { name: 'Vembanad Lake Cruise', distance: '0.2 km' },
      { name: 'Pathiramanal Island', distance: '20 min boat' }
    ],
    coordinates: { lat: 9.6175, lng: 76.4301 },
    images: [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'kumarakom-lagoon-cottage',
        name: 'Lagoon Heritage Cottage',
        type: 'Cottage',
        pricePerNight: 11200,
        maxGuests: 3,
        totalRooms: 8,
        sizeSqFt: 650,
        bedType: 'Four-Poster King Bed',
        facilities: ['Lakefront Veranda', 'Open-Air Courtyard Bath', 'Minibar', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=900&q=80',
        available: true
      },
      {
        id: 'kumarakom-pool-villa',
        name: 'Presidential Lakefront Pool Villa',
        type: 'Private Villa',
        pricePerNight: 19500,
        maxGuests: 4,
        totalRooms: 3,
        sizeSqFt: 1380,
        bedType: 'King Bed + Twin Suite',
        facilities: ['Private Pool', 'Private Jetty', 'Gazebo Dining', 'Jacuzzi', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  },
  {
    id: 'namma-oru-coorg-coffee-estate',
    name: 'Namma Oru Coorg Canopy Estate',
    location: 'Coorg, Karnataka',
    state: 'Karnataka',
    resortType: 'Forest & Plantation Resort',
    tagline: 'Rainforest treehouses & spice plantation sanctuaries',
    description:
      'Tucked deep within a 120-acre shade-grown Arabica coffee and cardamom estate in Kodagu, experience misty mornings, guided wildlife trails, and Kodava hospitality in luxury timber lodges.',
    priceStarting: 7800,
    rating: 4.7,
    reviewCount: 96,
    popularityScore: 91,
    featured: true,
    popular: false,
    freeWifi: true,
    parkingDetails: 'Free Spacious Estate Parking & Buggy Transfers',
    swimmingPoolDetails: 'Forest Canopy Heated Pool with Poolside Juice Bar',
    restaurantDetails: 'Kodava Hearth (Authentic Pandi Curry & Estate Coffee Bar)',
    amenities: [
      'Forest Heated Pool',
      'Coffee Estate Walks',
      'Free Wi-Fi',
      'Free Parking',
      'Archery & Zip-line',
      'Spa Pavilion'
    ],
    nearbyAttractions: [
      { name: 'Abbey Falls', distance: '9 km' },
      { name: 'Raja’s Seat', distance: '12 km' },
      { name: 'Dubare Elephant Camp', distance: '22 km' }
    ],
    coordinates: { lat: 12.4244, lng: 75.7382 },
    images: [
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'coorg-canopy-room',
        name: 'Coffee Canopy Deluxe Room',
        type: 'Deluxe Room',
        pricePerNight: 7800,
        maxGuests: 2,
        totalRooms: 10,
        sizeSqFt: 480,
        bedType: 'King Bed',
        facilities: ['Estate View Deck', 'Coffee Press', 'Smart TV', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
        available: true
      },
      {
        id: 'coorg-treehouse-villa',
        name: 'Elevated Rainforest Treehouse',
        type: 'Treehouse Villa',
        pricePerNight: 13900,
        maxGuests: 3,
        totalRooms: 4,
        sizeSqFt: 820,
        bedType: 'King Bed',
        facilities: ['360° Forest Deck', 'Freestanding Copper Tub', 'Fireplace', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  },
  {
    id: 'namma-oru-pondicherry-shore',
    name: 'Namma Oru Coromandel Shores',
    location: 'Pondicherry, Tamil Nadu',
    state: 'Tamil Nadu',
    resortType: 'Beachfront Resort',
    tagline: 'Franco-Tamil coastal elegance beside golden Bay of Bengal sands',
    description:
      'Blending French colonial colonnades with warm Chettinad courtyards on a private stretch of Serenity Beach, indulge in sunrise yoga, oceanfront infinity swims, and artisan boulangerie mornings.',
    priceStarting: 9400,
    rating: 4.8,
    reviewCount: 164,
    popularityScore: 96,
    featured: false,
    popular: true,
    freeWifi: true,
    parkingDetails: 'Complimentary Underground & Valet Parking',
    swimmingPoolDetails: 'Oceanfront Saltwater Infinity Pool & Kids Splash Zone',
    restaurantDetails: 'Maison Coromandel (French-Coastal Bistro) & Sunset Deck Bar',
    amenities: [
      'Private Beach Access',
      'Saltwater Infinity Pool',
      'Free Wi-Fi',
      'Valet Parking',
      'Yoga Shala',
      'Bicycle Rentals'
    ],
    nearbyAttractions: [
      { name: 'Promenade Rock Beach', distance: '6 km' },
      { name: 'Auroville Matrimandir', distance: '8 km' },
      { name: 'White Town Heritage Walk', distance: '6.5 km' }
    ],
    coordinates: { lat: 11.9702, lng: 79.8434 },
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'pondy-ocean-suite',
        name: 'Coromandel Sea View Suite',
        type: 'Suite',
        pricePerNight: 9400,
        maxGuests: 3,
        totalRooms: 7,
        sizeSqFt: 560,
        bedType: 'King Bed',
        facilities: ['Ocean Balcony', 'Nespresso Bar', 'Rain Shower', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
        available: true
      },
      {
        id: 'pondy-beach-villa',
        name: 'Private Dune Pool Villa',
        type: 'Private Villa',
        pricePerNight: 16800,
        maxGuests: 4,
        totalRooms: 4,
        sizeSqFt: 1150,
        bedType: 'King + Twin',
        facilities: ['Private Courtyard Pool', 'Direct Beach Gate', 'Outdoor Shower', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  },
  {
    id: 'namma-oru-ooty-heritage',
    name: 'Namma Oru Nilgiri Crest',
    location: 'Ooty, Tamil Nadu',
    state: 'Tamil Nadu',
    resortType: 'Heritage Luxury Resort',
    tagline: 'Victorian stone manor overlooking emerald Nilgiri peaks',
    description:
      'Restored from a 1920s British planter manor amid fragrant eucalyptus groves, Namma Oru Nilgiri Crest offers crackling fireplaces, glass conservatory dining, and curated Nilgiri mountain rail excursions.',
    priceStarting: 6900,
    rating: 4.6,
    reviewCount: 84,
    popularityScore: 87,
    featured: false,
    popular: true,
    freeWifi: true,
    parkingDetails: 'On-Site Guarded Driveway Parking (35 cars)',
    swimmingPoolDetails: 'Indoor Glasshouse Heated Pool & Steam Sauna',
    restaurantDetails: 'The Glass Conservatory (Anglo-Indian & Nilgiri Gourmet)',
    amenities: [
      'Indoor Heated Pool',
      'Library & Billiards Lounge',
      'Free Wi-Fi',
      'Free Parking',
      'Horse Riding',
      'Garden High Tea'
    ],
    nearbyAttractions: [
      { name: 'Ooty Botanical Gardens', distance: '4 km' },
      { name: 'Doddabetta Peak', distance: '7 km' },
      { name: 'Nilgiri Mountain Railway', distance: '5 km' }
    ],
    coordinates: { lat: 11.4102, lng: 76.695 },
    images: [
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519449556851-5720b33024e7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'ooty-manor-room',
        name: 'Heritage Manor Classic',
        type: 'Deluxe Room',
        pricePerNight: 6900,
        maxGuests: 2,
        totalRooms: 9,
        sizeSqFt: 440,
        bedType: 'Queen/King Bed',
        facilities: ['Wood Fireplace', 'Heated Blanket', 'High Tea Service', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=900&q=80',
        available: true
      },
      {
        id: 'ooty-crest-suite',
        name: 'Nilgiri Panorama Suite',
        type: 'Suite',
        pricePerNight: 11500,
        maxGuests: 4,
        totalRooms: 4,
        sizeSqFt: 790,
        bedType: 'King Bed + Living Parlor',
        facilities: ['Bay Window Sit-out', 'Fireplace', 'Bathtub', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  },
  {
    id: 'namma-oru-kabini-wilderness',
    name: 'Namma Oru Kabini River Lodge',
    location: 'Kabini, Karnataka',
    state: 'Karnataka',
    resortType: 'Wildlife & Spa Resort',
    tagline: 'Luxury safari pavilions along the serene Kabini riverbanks',
    description:
      'Bordering Nagarhole Tiger Reserve, Namma Oru Kabini River Lodge pairs sustainable luxury tented suites with guided jeep safaris, coracle river rides, and twilight naturalist storytelling.',
    priceStarting: 14200,
    rating: 4.9,
    reviewCount: 73,
    popularityScore: 93,
    featured: true,
    popular: false,
    freeWifi: true,
    parkingDetails: 'Secure Covered Safari Lodge Parking',
    swimmingPoolDetails: 'River-facing Infinity Pool & Ayurvedic Hydro-Therapy',
    restaurantDetails: 'Pugmark River Pavilion (Regional Wilderness Buffet & Grill)',
    amenities: [
      'Guided Jeep & Boat Safaris',
      'Riverfront Infinity Pool',
      'Free Wi-Fi',
      'Covered Parking',
      'Naturalist Desk',
      'Bush Dinners'
    ],
    nearbyAttractions: [
      { name: 'Nagarhole National Park Gate', distance: '3 km' },
      { name: 'Kabini Backwaters', distance: '0.1 km' },
      { name: 'Irpu Waterfalls', distance: '38 km' }
    ],
    coordinates: { lat: 11.9369, lng: 76.3374 },
    images: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1535827841776-24afc1e255ac?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80'
    ],
    rooms: [
      {
        id: 'kabini-safari-tent',
        name: 'Luxury Riverfront Safari Pavilion',
        type: 'Luxury Tent',
        pricePerNight: 14200,
        maxGuests: 3,
        totalRooms: 6,
        sizeSqFt: 720,
        bedType: 'King Bed',
        facilities: ['Private River Deck', 'Binoculars Kit', 'Outdoor Shower', 'Free Wi-Fi'],
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        available: true
      }
    ]
  }
];

export const SAMPLE_OFFERS = [
  {
    id: 'monsoon-mist-escape',
    title: 'Royal Monsoon Mist Escape',
    subtitle: 'Complimentary Spa Ritual + 20% Off Hilltop Pool Villas',
    badge: 'SEASONAL OFFER',
    code: 'NAMMA20',
    discountText: '20% OFF',
    validUntil: '2027-03-31',
    resortLocation: 'Munnar & Coorg',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    active: true
  },
  {
    id: 'honeymoon-lagoon-retreat',
    title: 'Backwater Honeymoon Retreat',
    subtitle: 'Private Candlelit Lakefront Dinner & Sunset Shikara Cruise',
    badge: 'ROMANTIC GETAWAY',
    code: 'LAGOON15',
    discountText: '15% OFF',
    validUntil: '2027-06-30',
    resortLocation: 'Kumarakom & Pondicherry',
    image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=900&q=80',
    active: true
  },
  {
    id: 'early-bird-gold',
    title: 'Early Bird Gold Privilege',
    subtitle: 'Flat ₹2,500 Instant Savings on 3+ Night Stays',
    badge: 'LIMITED TIME',
    code: 'GOLD2500',
    discountText: 'FLAT ₹2,500 OFF',
    validUntil: '2027-12-31',
    resortLocation: 'All NAMMA ORU Resorts',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    active: true
  }
];

export const SAMPLE_COUPONS = [
  {
    id: 'NAMMA20',
    code: 'NAMMA20',
    discountType: 'percentage',
    discountValue: 20,
    maxDiscount: 5000,
    minBookingAmount: 8000,
    expiryDate: '2027-12-31',
    usageLimit: 500,
    usedCount: 12,
    active: true
  },
  {
    id: 'LAGOON15',
    code: 'LAGOON15',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscount: 4000,
    minBookingAmount: 7000,
    expiryDate: '2027-12-31',
    usageLimit: 300,
    usedCount: 8,
    active: true
  },
  {
    id: 'GOLD2500',
    code: 'GOLD2500',
    discountType: 'fixed',
    discountValue: 2500,
    maxDiscount: 2500,
    minBookingAmount: 12000,
    expiryDate: '2027-12-31',
    usageLimit: 400,
    usedCount: 5,
    active: true
  }
];

export async function seedFirestoreCatalog() {
  const batch = writeBatch(db);

  SAMPLE_RESORTS.forEach((resort) => {
    const { rooms, ...resortDoc } = resort;
    const resortRef = doc(db, 'resorts', resort.id);
    batch.set(
      resortRef,
      {
        ...resortDoc,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );

    rooms.forEach((room) => {
      const roomRef = doc(db, 'rooms', room.id);
      batch.set(
        roomRef,
        {
          ...room,
          resortId: resort.id,
          resortName: resort.name,
          createdAt: new Date().toISOString()
        },
        { merge: true }
      );
    });
  });

  SAMPLE_OFFERS.forEach((offer) => {
    const offerRef = doc(db, 'offers', offer.id);
    batch.set(offerRef, offer, { merge: true });
  });

  SAMPLE_COUPONS.forEach((coupon) => {
    const couponRef = doc(db, 'coupons', coupon.id);
    batch.set(couponRef, coupon, { merge: true });
  });

  await batch.commit();
  return {
    resorts: SAMPLE_RESORTS.length,
    offers: SAMPLE_OFFERS.length,
    coupons: SAMPLE_COUPONS.length
  };
}
