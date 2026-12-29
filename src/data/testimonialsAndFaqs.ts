export interface ReviewItem {
  id?: string | number
  author: string
  text: string
  date?: string
}

export interface FAQItem {
  question: string
  answer: string
}

export const DEFAULT_GMB_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    author: 'shashwat jaiswal',
    date: '2 months ago',
    text: 'They are having great collection of jewellery and the best thing is they are the manufacturer and exporter of these jewellery love their collections🫶',
  },
  {
    id: 2,
    author: 'Saira chudesara',
    date: '2 months ago',
    text: 'Was referred to this shop by someone but this is the must visit place for jewelry awesome collection friendly staff n very satisfying experience',
  },
  {
    id: 3,
    author: 'Avy Baccha',
    date: 'a year ago',
    text: 'The shop has exclusive collection genuine metal ,very humble. Rahul is very patient in showing the collection. I will recommend to buy from here.',
  },
  {
    id: 4,
    author: 'Manisha Singh',
    date: 'a year ago',
    text: 'Nice experience,even nice collection....mostly wholesaler can purchase from here',
  },
  {
    id: 5,
    author: 'Deepanjali Jain',
    date: '2 years ago',
    text: 'Very friendly staff, they have beautiful collections and they also customise. What else a happy customer needs! Love all the stuff',
  },
  {
    id: 6,
    author: 'Ayushi Jain',
    date: 'a year ago',
    text: 'Nice collection & nice behaviour of all staff . Best experience in johri bazar.',
  },
  {
    id: 7,
    author: 'Chanchal Sharma',
    date: 'a year ago',
    text: 'Excellent jwellery design and nice behaviour of staff @Ajay sharma ji and Komal ji🙏',
  },
  {
    id: 8,
    author: 'Priyanka Gupta',
    date: 'a year ago',
    text: 'Amazing experience ... Jewellery collections are fabulous... Customer services are very good... I am very satisfied with their services. 😍😍☺️☺️',
  },
  {
    id: 9,
    author: 'Sanjay Bangarulingam',
    date: '2 months ago',
    text: 'Very nice collection. Extremely helpful and respectful',
  },
  {
    id: 10,
    author: 'Anju sharma',
    date: 'a year ago',
    text: 'Very good collection, great sales people too. had a lovely experience',
  },
  {
    id: 11,
    author: 'Vilina',
    date: 'a year ago',
    text: 'Amazing store with great staff! Loved the pieces here and got everything for myself and my mom',
  },
  {
    id: 12,
    author: 'Satish Kumar singh',
    date: '2 months ago',
    text: 'Very nice collection. Must visit',
  },
]

export const DEFAULT_FAQS: FAQItem[] = [
  {
    question: 'How do I calculate the price of a product?',
    answer:
      'Each jewellery photo in our website/catalog has a unique code.\nTo calculate the price:\n• Multiply the code by the price factor (shared by our team).\n👉 Contact us on WhatsApp (+91 96808 65791) for the calculation number and final price.',
  },
  {
    question: 'What is the minimum order value?',
    answer: '• Domestic (India): ₹10,000\n• International Orders: ₹20,000',
  },
  {
    question: 'Do you provide international shipping?',
    answer:
      '✅ Yes! We ship jewellery worldwide.\n• Countries we already deliver to: USA, Canada, UK, Italy, UAE, Australia, New Zealand, Netherlands, and many more.\n• Delivery Time: 5–12 business days (varies by country).\n👉 To place an international order, contact us on WhatsApp.',
  },
  {
    question: 'How are wholesale orders delivered?',
    answer:
      '• Domestic (India): DTDC, Skyking, Professional Couriers (or your preferred courier).\n• International: UPS, DTDC, Atlantic International Express (or your preferred courier).',
  },
  {
    question: 'Do you charge extra for courier/shipping?',
    answer:
      'Yes, shipping charges are separate from the order value.\n• Domestic Orders: ₹80–₹100 per kg (depends on city & state)\n• International Orders: Based on parcel weight & dimensions.',
  },
  {
    question: 'Do you provide a GST bill?',
    answer:
      'Yes, we issue a GST invoice on all purchases.\n• Share your GST number to claim input credit.\n• GST Rate: 3% on imitation & silver jewellery.',
  },
  {
    question: 'How can I place a wholesale order?',
    answer:
      'You can order in 3 simple ways:\n1. Share selected product photos on WhatsApp\n2. Join a live video call to explore our stock\n3. Visit our showroom at Johari Bazaar, Jaipur\n\n📌 Note: The catalog is for reference only. We stock thousands of new designs in Kundan, Polki, Antique, Bridal, Rajwada & Western jewellery.',
  },
  {
    question: 'Do you accept Cash on Delivery (COD)?',
    answer: '❌ No, COD is not available for wholesale orders.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      '• In-store: Credit/Debit Cards\n• Online: Bank Transfer (NEFT/RTGS/IMPS), UPI (PhonePe, Paytm, Google Pay)',
  },
  {
    question: 'What types of jewellery do you sell?',
    answer:
      'We specialize in premium imitation jewellery that looks just like real gold & diamonds.\n• Jewellery Types: Necklaces, Earrings, Rings, Bangles, Bracelets, Maang Tikka, Bridal Sets & more\n• Styles: Kundan, Polki, Antique, Diamond Look, Rajwada, Western, Bridal & Semi-Bridal.',
  },
  {
    question: 'Can I track my order online?',
    answer:
      'Yes. Once dispatched, we will share a tracking number so you can track your parcel directly on the courier’s website.',
  },
  {
    question: 'What if I receive a damaged or wrong item?',
    answer:
      'We ensure 100% customer satisfaction. If you receive a damaged or incorrect product, we will replace or repair it.\n\n⚠️ Important: Please record an unboxing video of the parcel. It is mandatory to process any replacement or claim.',
  },
]
