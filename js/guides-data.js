/* ==========================================================================
   PET CARE & BUYING GUIDES — নতুন guide যোগ করার ফাইল (Paw Pickings)

   নতুন guide যোগ করার নিয়ম:
   1) নিচের যেকোনো একটা guide-এর { ... } ব্লক পুরোটা কপি করুন
      (শুরুর  {  থেকে শেষের  },  পর্যন্ত, কমাসহ)।
   2) ব্লকটা নিচের তালিকায় যেখানে চান সেখানে পেস্ট করুন।
      * তালিকার সবচেয়ে উপরে বসালে guide পেজে সবার আগে দেখাবে
      * তালিকার সবচেয়ে নিচে বসালে সবার শেষে দেখাবে
   3) লেখাগুলো বদলান। প্রতিটা ব্লকের শেষে কমা (,) থাকবে।
      শুধু একদম শেষ ব্লকে কমা না দিলেও চলবে।

   প্রতিটা ঘরের মানে:
     pet       : কার জন্য (কার্ডে দেখায়)  যেমন "Dogs", "Cats", "Dogs & Cats"
     readTime  : কত মিনিটে পড়া যায় (শুধু সংখ্যা)
     title     : guide-এর নাম
     excerpt   : কার্ডের ছোট বর্ণনা (১-২ লাইন)
     image     : ছবির পথ, যেমন "images/thumbnails/guide-cat-fountain.jpg"
                 (ছবি না থাকলে "" রাখুন, তখন একটা paw আইকন দেখাবে)
     imageAlt  : ছবির বর্ণনা (এক লাইন)
     content   : "Read Guide" চাপলে popup-এ যা দেখাবে। প্রতিটা লাইন " " কোটের ভেতরে,
                 লাইনের শেষে কমা। লেখার ধরন:
                   "সাধারণ লাইন"        → সাধারণ প্যারাগ্রাফ
                   "## Heading"         → ছোট শিরোনাম
                   "- Point"            → বুলেট পয়েন্ট (পরপর লিখলে একটা তালিকা হয়)

   সতর্কতা: লেখার ভেতরে ডাবল কোট (") ব্যবহার করবেন না, দরকার হলে ' ব্যবহার করুন।
   ========================================================================== */

window.GUIDES = [

  {
    id: "cat-water-fountain",
    pet: "Cats",
    type: "buying",
    category: "fountains-bowls",
    subcategory: "Water Fountains",
    date: "2026-11-20",
    popularity: 90,
    readTime: 4,
    title: "How to Choose a Cat Water Fountain",
    excerpt: "Learn why stainless steel and ceramic fountains beat plastic bowls, what pump decibel level to look for, and how often to swap filters.",
    image: "images/thumbnails/guide-cat-fountain.jpg",
    imageAlt: "Tabby cat drinking from a stainless steel water fountain",
    content: [
      "Cats naturally prefer moving water because their instincts tell them flowing streams are fresher than stagnant puddles.",
      "## What to look for",
      "- Material: 304 stainless steel or glazed ceramic resist scratches where bacteria hide.",
      "- Noise: aim for a pump rated under 35 dB for quiet bedrooms.",
      "- Size: choose a reservoir holding at least 2 liters for multi-cat homes.",
      "## Keeping it clean",
      "Rinse the pump impeller weekly and replace carbon filters once a month."
    ]
  },

  {
    id: "dog-mealtime-routine",
    pet: "Dogs",
    type: "care",
    category: "food-treats",
    subcategory: "Feeding Routine",
    date: "2026-11-25",
    popularity: 75,
    readTime: 5,
    title: "Building a Calm Mealtime Routine for Dogs",
    excerpt: "From elevated bowls to slow feeders and single-ingredient training treats, simple habits make mealtime healthier and stress-free.",
    image: "images/thumbnails/guide-dog-nutrition.jpg",
    imageAlt: "Labrador dog sitting beside a ceramic food bowl",
    content: [
      "Consistent meal schedules support digestion and reduce begging. Measure portions based on your dog's ideal adult weight, and keep fresh water next to the feeding station.",
      "Consider a slow-feeder or puzzle mat if your pup finishes kibble in under two minutes. Reserve freeze-dried single-ingredient treats for training rewards so daily calories stay balanced."
    ]
  },

  {
    id: "grooming-checklist",
    pet: "Dogs & Cats",
    type: "care",
    category: "grooming",
    subcategory: "At-Home Grooming",
    date: "2026-12-01",
    popularity: 60,
    readTime: 4,
    title: "Stress-Free At-Home Grooming Checklist",
    excerpt: "Keep shedding under control and trim nails safely at home with quiet tools, short sessions, and positive treat rewards.",
    image: "images/thumbnails/guide-pet-grooming.jpg",
    imageAlt: "Owner brushing a golden retriever dog coat at home",
    content: [
      "Short 5-minute grooming sessions twice a week work far better than one long battle once a month.",
      "Start by brushing with the direction of coat growth using a rounded-pin slicker or deshedding tool.",
      "Introduce a quiet cordless nail grinder gradually. Let your pet sniff it while powered off, reward calmly, and trim just the clear tip of one or two nails at a time."
    ]
  },

  {
    id: "indoor-cat-corner",
    pet: "Cats",
    type: "care",
    category: "cat-trees",
    subcategory: "Cozy Corners",
    date: "2026-12-05",
    popularity: 50,
    readTime: 3,
    title: "Creating a Cozy Indoor Cat Corner",
    excerpt: "Combine vertical perches, sisal scratching posts, and crinkle tunnels to satisfy climbing instincts and save your sofa.",
    image: "images/thumbnails/guide-cat-play.svg",
    imageAlt: "Indoor cat play and enrichment guide illustration",
    content: [
      "Indoor cats thrive when they have vertical territory near a sunny window.",
      "Place a sturdy multi-level cat tree away from noisy appliances, add a collapsible crinkle tunnel for afternoon zoomies, and rotate interactive wand toys every few days so playtime always feels fresh."
    ]
  }

];
