/* ==========================================================================
   COMPARISONS DATABASE (Paw Pickings)
   এই ফাইলটাই Compare পেজের ডেটাবেস। নতুন comparison যোগ করা বা পুরনো বদলানো
   হবে শুধু এখানে। compare.html, compare.js বা style.css ছুঁতে হবে না।

   ==========================================================================
   ১. নতুন comparison যোগ করার নিয়ম (ধাপে ধাপে)
   ==========================================================================
   (ক) নিচের COMPARISONS লিস্টের যেকোনো একটা comparison ব্লক কপি করুন।
       কপি করবেন শুধু { দিয়ে শুরু হওয়া অংশ থেকে } পর্যন্ত।
       window.COMPARISONS = [ লাইনটা আর শেষের ]; কপি করবেন না, এই দুটো
       পুরো ফাইলে শুধু একবারই থাকবে।
   (খ) আগের শেষ ব্লকের } এর পরে কমা (,) বসান।
   (গ) কমার নিচে কপি করা ব্লক পেস্ট করুন।
   (ঘ) ভেতরের লেখাগুলো নিজের মতো বদলান (নিচে প্রতিটার ব্যাখ্যা আছে)।
   (ঙ) Ctrl + S দিয়ে সেভ করুন, তারপর Compare পেজ রিফ্রেশ করুন (Ctrl + F5)।

   কমার নিয়ম: প্রতিটা ব্লকের পরে কমা বসবে, শুধু সবার শেষ ব্লকের পরে
   কমা বসবে না। কমা ভুল হলে পুরো Compare পেজ ফাঁকা দেখাবে।

   ==========================================================================
   ২. প্রতিটা field কী কাজ করে
   ==========================================================================

   id (বাধ্যতামূলক)
     comparison-এর একটা আলাদা ছোট নাম। শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা
     আর হাইফেন (-) দেবেন, space দেবেন না। যেমন: "best-dog-beds"
     কাজ: এই নাম দিয়ে সরাসরি লিংক বানানো যায়, যেমন compare.html#best-dog-beds
     লিংকে ক্লিক করলে পেজ সোজা ওই comparison-এ চলে যাবে।
     সাবধান: দুটো comparison-এ একই id দেওয়া যাবে না, প্রতিটা আলাদা হতে হবে।

   pet (বাধ্যতামূলক)
     "dogs" অথবা "cats" অথবা "both" লিখবেন।
     কাজ: পেজের উপরের All / Dogs / Cats বাটনে ফিল্টার করার জন্য।
       "dogs" হলে All আর Dogs বাটনে দেখাবে, Cats বাটনে লুকিয়ে যাবে।
       "cats" হলে All আর Cats বাটনে দেখাবে, Dogs বাটনে লুকিয়ে যাবে।
       "both" হলে সব বাটনেই দেখাবে (কুকুর আর বিড়াল মেশানো হলে এটা দেবেন)।
     মনে রাখবেন: ফিল্টার বাটন তখনই আসে যখন ২টা বা তার বেশি comparison থাকে।

   title (বাধ্যতামূলক)
     comparison কার্ডের বড় শিরোনাম। যেমন: "Dog Essentials Comparison"

   intro (ঐচ্ছিক)
     শিরোনামের ঠিক নিচের এক-দুই লাইনের ছোট বর্ণনা। না দিলে বর্ণনা ছাড়াই
     কার্ড দেখাবে। লাইনটা পুরোই মুছে দিতে পারেন।

   products (বাধ্যতামূলক)
     কোন কোন product তুলনা হবে, তাদের id-এর তালিকা।
     যেমন: ["dog-orthopedic-bed", "dog-no-pull-harness"]
     id কোথায় পাবেন: js/products.js খুলুন। প্রতিটা product-এর শুরুতে
     id: "..." লেখা আছে, ওই নামটাই এখানে বসাতে হবে (হুবহু একই বানান)।
     কাজ: product-এর ছবি, rating আর Amazon লিংক আপনা-আপনি products.js
     থেকে চলে আসে, এখানে আলাদা করে লিখতে হয় না।
     নিয়ম:
       - ২ থেকে ৩টা product দিন। মোবাইলে ৩টাই সবচেয়ে ভালো দেখায়।
       - ৩টার বেশি দিলে শুধু প্রথম ৩টা দেখাবে।
       - products.js-এ নেই এমন id দিলে সেটা বাদ পড়ে যাবে। কমপক্ষে ২টা সঠিক
         id না থাকলে পুরো comparison-টাই পেজে দেখাবে না।
       - Amazon affiliate লিংক বদলাতে চাইলে এখানে নয়, products.js-এর ওই
         product-এর link: "..." লাইনে বদলান।

   short (ঐচ্ছিক, কিন্তু দেওয়া ভালো)
     প্রতিটা product-এর ছোট নাম (১-২ শব্দ), products-এর ঠিক একই ক্রমে।
     যেমন: ["Dog Bed", "Harness", "Puzzle Toy"]
     কাজ: মোবাইলে উপরের আটকে-থাকা (sticky) অংশে ছবির নিচে এই নাম দেখায়।
     না দিলে product-এর পুরো লম্বা নাম বসবে, তাতে ওই অংশ অনেক বড় হয়ে যায়।

   badges (ঐচ্ছিক)
     কোনো product-এর নামের নিচে হলুদ ছোট ট্যাগ।
     লেখার নিয়ম: product-এর id দিয়ে, তারপর কোলন, তারপর ট্যাগের লেখা।
     যেমন:  badges: { "dog-orthopedic-bed": "Best Overall" }
     একাধিক ট্যাগ দিলে কমা দিয়ে আলাদা করুন (শেষটায় কমা নয়)।
     ট্যাগ ছোট রাখুন (২-৩ শব্দ), যেমন: "Best Overall", "Best Value", "Top Rated"
     কোনো ট্যাগ না চাইলে badges অংশটা পুরোই মুছে দিন।

   rows (বাধ্যতামূলক)
     তুলনার লাইনগুলো। প্রতিটা লাইন একটা { } ব্লক, মাঝে কমা দিয়ে আলাদা।
     প্রতিটা লাইনে থাকে:
       label  : লাইনের নাম, যেমন "Best For", "Key Highlight", "Size"
       values : প্রতিটা product-এর জন্য এক লাইনের ছোট লেখা, products-এর
                ঠিক একই ক্রমে। product ৩টা হলে values-ও ৩টা, ২টা হলে ২টা।
       winner : (ঐচ্ছিক) কোন product এই লাইনে সেরা, তার নম্বর। এই ঘর সবুজ
                হয়ে ✓ চিহ্ন পাবে। গোনা শুরু হয় ০ থেকে:
                  winner: 0       প্রথম product সেরা
                  winner: 1       দ্বিতীয় product সেরা
                  winner: 2       তৃতীয় product সেরা
                  winner: [0, 2]  প্রথম আর তৃতীয় দুটোই সেরা
                সেরা বলার মতো কিছু না থাকলে winner লাইনটা বাদ দিন।
     টিপস: ঘরের লেখা ছোট রাখুন (৩-৮ শব্দ), না হলে মোবাইলে অনেক লম্বা হয়ে যায়।
     আপনা-আপনি যা যোগ হয় (আপনাকে লিখতে হবে না):
       - Rating লাইন: products.js-এর rating থেকে, সবচেয়ে বেশি যেটার সেটা
         সবুজ হয়। সবার rating সমান হলে কোনোটা সবুজ হয় না।
       - Where to Check লাইন: প্রতিটা product-এর নিচে "Check on Amazon" বাটন।

   verdict (ঐচ্ছিক)
     শেষের "Our Verdict" নীল বক্সের লাইনগুলো। প্রতিটা লাইন কোটেশনের ভেতরে,
     লাইনগুলোর মাঝে কমা (শেষ লাইনে কমা নয়)।
     কাজ: পাঠক যেন সহজে বুঝতে পারে কোনটা কার জন্য ভালো। সাধারণত প্রতি
     product-এর জন্য একটা লাইন লিখলে সবচেয়ে ভালো কাজ করে।
     বক্স না চাইলে verdict অংশটা পুরো মুছে দিন।

   showRating (ঐচ্ছিক)
     showRating: false লিখলে আপনা-আপনি আসা Rating লাইনটা দেখাবে না।
     না লিখলে Rating লাইন দেখাবে। লিখতে চাইলে verdict-এর ঠিক আগে বা
     পরে বসান, আর আগের লাইনের শেষে কমা দিতে ভুলবেন না।

   Pros / Cons (কিছু লিখতে হবে না)
     কার্ডের নিচে প্রতিটা product-এর জন্য "Pros & Cons" ট্যাপ করে খোলার
     বক্স আসে। তথ্য নেয় products.js-এর ওই product-এর details-এর pros আর
     cons থেকে। কোনো product-এ details না থাকলে তার বক্স আসবে না।
     এগুলো বদলাতে চাইলে products.js-এ বদলান।

   ==========================================================================
   ৩. জরুরি নিয়ম
   ==========================================================================
   - Amazon rule: কোথাও দাম (price) বা discount লিখবেন না।
   - সব লেখা ডবল কোটেশন "..." এর ভেতরে। লেখার মাঝে ডবল কোটেশন দিতে চাইলে
     সেটা এড়িয়ে চলুন, ঝামেলা হবে।
   - প্রতিটা লাইনের শেষে কমা লাগে, শুধু ব্লকের বা তালিকার একদম শেষ লাইনটা বাদে।
   - values-এর সংখ্যা সবসময় products-এর সংখ্যার সমান রাখুন।
   - ভুল হলে VS Code লাল দাগ দেখায়। পেজ ফাঁকা এলে প্রথমে কমা আর কোটেশন
     চেক করুন, তারপর দেখুন window.COMPARISONS = [ লাইন একবারই আছে কিনা।

   ==========================================================================
   ৪. নমুনা: ২ product-এর ছোট comparison (এই আকারে কপি করে বদলাতে পারেন)
   ==========================================================================
   {
     id: "my-new-comparison",
     pet: "dogs",
     title: "Dog Bed vs Harness",
     intro: "A quick look at two popular dog essentials.",
     products: ["dog-orthopedic-bed", "dog-no-pull-harness"],
     short: ["Dog Bed", "Harness"],
     badges: { "dog-orthopedic-bed": "Best Overall" },
     rows: [
       { label: "Best For", values: ["Resting", "Walking"], winner: 0 }
     ],
     verdict: [
       "Pick the bed for comfort.",
       "Pick the harness for walks."
     ]
   }
   ========================================================================== */

window.COMPARISONS = [

  {
    id: "top-picks-roundup",
    pet: "dogs",
    title: "Top Picks Comparison Roundup",
    intro: "Quickly compare our three highest-rated everyday pet essentials side by side.",
    products: ["dog-orthopedic-bed", "cat-stainless-fountain", "dog-no-pull-harness"],
    short: ["Dog Bed", "Cat Fountain", "Dog Harness"],
    badges: {
      "cat-stainless-fountain": "Top Rated"
    },
    rows: [
      {
        label: "Best For",
        values: [
          "Senior & large-breed dogs",
          "Picky drinkers & multi-cat homes",
          "Daily walks & leash training"
        ]
      },
      {
        label: "Key Highlight",
        values: [
          "Washable cover & joint-support foam",
          "Dishwasher-safe bowl & quiet pump",
          "Dual-clip chest support & breathable mesh"
        ]
      }
    ],
    verdict: [
      "Choose the Orthopedic Bolster Dog Bed if your dog is older or large and needs joint support while resting.",
      "Choose the Stainless Steel Cat Fountain if your cat ignores still water bowls.",
      "Choose the No-Pull Harness if you walk your dog daily and want more control on the leash."
    ]
  },

  {
    id: "dog-essentials",
    pet: "cats",
    title: "Dog Essentials Comparison",
    intro: "Compare three everyday essentials for dogs side by side.",
    products: ["dog-orthopedic-bed", "dog-no-pull-harness", "dog-puzzle-toy"],
    short: ["Dog Bed", "Harness", "Puzzle Toy"],
    rows: [
      {
        label: "Best For",
        values: [
          "Resting & joint support",
          "Daily walks",
          "Indoor playtime"
        ]
      },
      {
        label: "Key Highlight",
        values: [
          "Washable cover & joint-support foam",
          "Dishwasher-safe bowl & quiet pump",
          "Dual-clip chest support & breathable mesh"
        ]
      }
    ],
    verdict: [
      "Pick the bed if comfort matters most.",
      "Pick the harness for better leash control.",
      "Pick the puzzle toy to keep your dog busy indoors."
    ]
  },

{
    id: "dog-essentials",
    pet: "cats",
    title: "Dog Essentials Comparison",
    intro: "Compare three everyday essentials for dogs side by side.",
    products: ["dog-orthopedic-bed", "dog-no-pull-harness", "dog-puzzle-toy"],
    short: ["Dog Bed", "Harness", "Puzzle Toy"],
    rows: [
      {
        label: "Best For",
        values: [
          "Resting & joint support",
          "Daily walks",
          "Indoor playtime"
        ]
      },
      {
        label: "Key Highlight",
        values: [
          "Washable cover & joint-support foam",
          "Dishwasher-safe bowl & quiet pump",
          "Dual-clip chest support & breathable mesh"
        ]
      }
    ],
    verdict: [
      "Pick the bed if comfort matters most.",
      "Pick the harness for better leash control.",
      "Pick the puzzle toy to keep your dog busy indoors."
    ]
  }

  
];