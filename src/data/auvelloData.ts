export interface HookItem {
  id: string;
  index: string;
  title: string;
  description: string;
  stat: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  highlight: string;
  span: 'wide' | 'standard';
}

export interface DemoConcept {
  id: string;
  name: string;
  category: string;
  city: string;
  description: string;
  image: string;
  imageAlt: string;
  accentColor: string;
  whatsappGreeting: string;
  heroHeadline: string;
  heroSubline: string;
  ctaLabel: string;
  address: string;
  hours: string;
  rating: string;
  items: Array<{
    name: string;
    detail: string;
    price: string;
  }>;
}

export interface PricingTier {
  id: 'starter' | 'growth' | 'pro';
  name: string;
  price: string;
  billing: string;
  tag: string;
  popular?: boolean;
  features: string[];
  buttonLabel: string;
}

export interface WhyItem {
  id: string;
  index: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  duration: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STUDIO_WHATSAPP_NUMBER = '919820411890';
export const STUDIO_EMAIL = 'auvello.studio@gmail.com';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STUDIO_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const HERO_PREVIEW_IMAGE = '/src/assets/images/hero_showcase_studio_1796143402440.jpg';

export const HOOK_ITEMS: HookItem[] = [
  {
    id: 'google-first',
    index: '01',
    title: 'They Google You First',
    description: '80% of customers check Google before visiting. No website = lost trust.',
    stat: '80% check online first',
  },
  {
    id: 'instagram-not-enough',
    index: '02',
    title: "Instagram Isn't Enough",
    description: 'Social feeds bury your prices, location, and booking info. A website puts everything in 1 tap.',
    stat: '1-tap access to info',
  },
  {
    id: 'competitors-online',
    index: '03',
    title: 'Your Competitors Are Online',
    description: 'Look like the #1 most trusted brand in your city in just 72 hours.',
    stat: '72-hour launch speed',
  },
];

export const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: 'high-converting',
    index: '01',
    title: 'High-Converting Websites',
    description: 'Custom 1-to-5 page sites designed to turn visitors into calls and walk-ins.',
    highlight: 'Structured around local buyer intent',
    span: 'wide',
  },
  {
    id: 'whatsapp-call',
    index: '02',
    title: '1-Tap WhatsApp & Call Setup',
    description: 'Customers message or call you directly from your site without saving numbers.',
    highlight: 'Instant pre-filled WhatsApp leads',
    span: 'standard',
  },
  {
    id: 'local-seo',
    index: '03',
    title: 'Local Google & Maps SEO',
    description: 'Show up when people search for your service near them.',
    highlight: 'City & neighbourhood search ready',
    span: 'standard',
  },
  {
    id: 'website-makeover',
    index: '04',
    title: 'Old Website Makeover',
    description: 'Turn slow, outdated websites into modern, fast-loading experiences.',
    highlight: 'Sub-second load speed on 4G/5G',
    span: 'wide',
  },
];

export const DEMO_CONCEPTS: DemoConcept[] = [
  {
    id: 'dentacare',
    name: 'DentaCare Studio',
    category: 'Dental Clinic',
    city: 'Indiranagar, Bengaluru',
    description: 'Clinic website with instant WhatsApp appointment booking & treatment list.',
    image: '/src/assets/images/dentacare_clinic_interior_1796143401813.jpg',
    imageAlt: 'Minimalist modern dental clinic interior with warm daylight and travertine counter',
    accentColor: '#111111',
    whatsappGreeting: 'Hi DentaCare Studio, I would like to book a consultation slot.',
    heroHeadline: 'Gentle, Modern Dentistry in Indiranagar.',
    heroSubline: 'Same-day digital X-rays, painless root canals, and transparent treatment plans.',
    ctaLabel: 'Book Consultation on WhatsApp',
    address: '12th Main Rd, HAL 2nd Stage, Bengaluru',
    hours: 'Mon–Sat · 9:30 AM – 8:00 PM',
    rating: '4.9 (340+ Google Reviews)',
    items: [
      { name: 'Digital Consultation & Scan', detail: '30-min checkup + intraoral scan', price: '₹500' },
      { name: 'Ultrasonic Scaling & Polish', detail: 'Single-sitting gentle hygiene', price: '₹1,499' },
      { name: 'Clear Aligners Assessment', detail: '3D smile simulation included', price: 'Free' },
    ],
  },
  {
    id: 'brew-crumb',
    name: 'Brew & Crumb Cafe',
    category: 'Cafe & Bakery',
    city: 'Bandra West, Mumbai',
    description: 'Aesthetic cafe & bakery site with digital menu, photos & Google Maps directions.',
    image: '/src/assets/images/brew_crumb_cafe_1796143401526.jpg',
    imageAlt: 'Artisanal coffee bar and sourdough bakery counter in warm morning sunlight',
    accentColor: '#111111',
    whatsappGreeting: 'Hi Brew & Crumb, I would like to pre-order sourdough & reserve a table.',
    heroHeadline: 'Small-Batch Coffee & Warm Sourdough, Daily.',
    heroSubline: 'Single-origin Chikmagalur roasts, French butter croissants, and quiet corner tables.',
    ctaLabel: 'Order & Reserve via WhatsApp',
    address: 'Chapel Road, Bandra West, Mumbai',
    hours: 'Daily · 7:30 AM – 10:30 PM',
    rating: '4.8 (610+ Google Reviews)',
    items: [
      { name: 'Chikmagalur Pour-Over', detail: 'Washed Arabica, notes of dark cocoa', price: '₹260' },
      { name: 'Cultured Butter Croissant', detail: 'Baked fresh at 7:30 AM & 4:00 PM', price: '₹220' },
      { name: 'Avocado & Chili Tartine', detail: 'House country sourdough, microgreens', price: '₹440' },
    ],
  },
  {
    id: 'apex-fitness',
    name: 'Apex Fitness Club',
    category: 'Boutique Gym',
    city: 'Koregaon Park, Pune',
    description: 'Modern gym landing page with membership plans & free trial pass form.',
    image: '/src/assets/images/apex_fitness_studio_1796143402675.jpg',
    imageAlt: 'Modern strength training studio with matte black racks and warm oak paneling',
    accentColor: '#111111',
    whatsappGreeting: 'Hi Apex Fitness Club, I want to claim my 3-day free trial pass.',
    heroHeadline: 'Strength, Conditioning & Guided Coaching.',
    heroSubline: 'Capped memberships, Olympic lifting platforms, and certified trainers in Koregaon Park.',
    ctaLabel: 'Claim 3-Day Free Trial Pass',
    address: 'Lane 7, Koregaon Park, Pune',
    hours: 'Mon–Sun · 5:30 AM – 10:00 PM',
    rating: '4.9 (280+ Google Reviews)',
    items: [
      { name: 'Monthly Open Access', detail: 'Full gym floor + locker rooms', price: '₹3,200/mo' },
      { name: 'Quarterly Transformation', detail: 'Includes body scan + nutrition check', price: '₹8,400/3mo' },
      { name: '1-on-1 Strength Coaching', detail: '12 personal sessions per month', price: '₹12,000/mo' },
    ],
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter Launch',
    price: '₹2,999',
    billing: 'One-Time',
    tag: 'Best for Shops, Tutors & Freelancers',
    features: [
      '1-Page Modern Scroll Website',
      'Direct WhatsApp Chat & Call Buttons',
      'Photo Gallery, Services & Google Map',
      'Mobile-Friendly & Fast Loading',
      'Free Lifetime Subdomain Hosting (or connect your own domain)',
      'Delivered in 48–72 Hours',
    ],
    buttonLabel: 'Start with Starter →',
  },
  {
    id: 'growth',
    name: 'Business Growth',
    price: '₹5,999',
    billing: 'One-Time',
    tag: 'Best for Clinics, Salons, Cafes & Gyms',
    popular: true,
    features: [
      'Up to 5 Custom Pages (Home, About, Services, Gallery, Contact)',
      'Lead Capture Form + Direct WhatsApp Integration',
      'Local Google SEO Setup (Rank for city searches)',
      'Social Media & Google Reviews Showcase',
      '30 Days Free Text/Photo Edits',
      'Delivered in 4–5 Days',
    ],
    buttonLabel: 'Choose Growth Plan →',
  },
  {
    id: 'pro',
    name: 'Pro Store / Booking',
    price: '₹11,999',
    billing: 'One-Time',
    tag: 'Best for Brands Selling Online or Taking Bookings',
    features: [
      'Full Multi-Page Website or Online Store (Up to 25 Products)',
      'UPI / Razorpay / Card Payment Integration',
      'Automated Appointment / Order Notifications',
      'Priority Support + 60 Days Free Edits',
      'Delivered in 7 Days',
    ],
    buttonLabel: 'Get Pro Quote →',
  },
];

export const WHY_ITEMS: WhyItem[] = [
  {
    id: 'risk-free',
    index: '01',
    title: 'Risk-Free Preview First',
    description: 'We show you a working concept before asking for final payment.',
  },
  {
    id: 'mobile-users',
    index: '02',
    title: 'Built for Indian Mobile Users',
    description: 'Ultra-fast loading even on 4G/5G mobile data.',
  },
  {
    id: 'own-everything',
    index: '03',
    title: 'You Own 100% Everything',
    description: 'No monthly lock-ins or agency traps. Your site belongs to you.',
  },
  {
    id: 'founder-support',
    index: '04',
    title: 'Direct Founder Support',
    description: 'Talk directly on WhatsApp—no tickets, no waiting weeks for small changes.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: '10-Minute WhatsApp Chat',
    description: 'Send us your business name, photos, and services.',
    duration: 'Day 1',
  },
  {
    step: '02',
    title: 'Preview Your Live Site',
    description: 'Within 2–3 days, we send you a live link to review on your phone.',
    duration: 'Day 2–3',
  },
  {
    step: '03',
    title: 'Launch & Get Customers',
    description: 'We connect your domain and your new website goes live.',
    duration: 'Go Live',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'pricing-why',
    question: 'Why are your prices lower than big agencies?',
    answer:
      'We use modern AI-accelerated workflows and keep our studio lean—passing the savings directly to growing local businesses.',
  },
  {
    id: 'monthly-fees',
    question: 'Are there any monthly fees?',
    answer:
      'Zero monthly fees to Auvello. You only renew your domain once a year if you buy a custom .com/.in.',
  },
  {
    id: 'no-photos-copy',
    question: "What if I don't have photos or website text?",
    answer:
      'No problem—we write professional copy for your business and use clean, licensed visuals if needed.',
  },
];
