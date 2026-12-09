/** Editorial content kept out of the UI components. */

export interface Testimonial {
  quote: string;
  name: string;
  place: string;
  product: string;
}

/** DEMO CONTENT — illustrative testimonials, not real customer reviews. */
export const demoTestimonials: Testimonial[] = [
  {
    quote:
      'The Masala Chai smells exactly like my grandmother’s kitchen on a winter morning. Our whole family now starts the day with it.',
    name: 'Ananya K.',
    place: 'Pune',
    product: 'Masala Chai',
  },
  {
    quote:
      'I have tried many Darjeeling teas. This one is genuinely delicate — floral, clean and beautifully packed. A little luxury every afternoon.',
    name: 'Rohan M.',
    place: 'Mumbai',
    product: 'Premium Darjeeling Tea',
  },
  {
    quote:
      'Kadak Chai that is actually kadak! Strong colour, rich taste and it holds up to plenty of milk. My office pantry is officially converted.',
    name: 'Meera I.',
    place: 'Chennai',
    product: 'Special Kadak Chai',
  },
  {
    quote: 'The Elaichi Tea is so fragrant that guests ask what we are brewing before the cup reaches them.',
    name: 'Kabir S.',
    place: 'New Delhi',
    product: 'Elaichi Tea',
  },
];

export const blendPillars = [
  {
    title: 'Selected Leaves',
    copy: 'Whole leaves and fine CTC from trusted gardens in Assam, Darjeeling and the Nilgiris — tasted batch by batch.',
    image: '/images/blend-jars.jpg',
    alt: 'Glass jars filled with loose tea leaves',
  },
  {
    title: 'Authentic Spices',
    copy: 'Cardamom from Idukki, ginger from Cochin, cinnamon and clove — hand-crushed in small quantities for real aroma.',
    image: '/images/blend-spices.jpg',
    alt: 'Whole Indian spices arranged on a table',
  },
  {
    title: 'Rich Aroma',
    copy: 'Blends rested before packing so leaf and spice settle into one balanced, unforgettable fragrance.',
    image: '/images/blend-aroma.jpg',
    alt: 'A cup of tea beside a pressed flower',
  },
  {
    title: 'Freshly Packed',
    copy: 'Sealed in small runs and dispatched quickly, so the tea you open tastes the way it did on our tasting table.',
    image: '/images/blend-fresh.jpg',
    alt: 'Fresh green tea powder and a whisk',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];
