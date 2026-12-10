// Drafts: not yet reviewed by a psychologist or nutritionist (plan.md section 11).
type Text = readonly [en: string, bn: string];

export type Article = {
  slug: string;
  title: Text;
  paragraphs: readonly Text[];
  step: Text; // one actionable step to finish on
  sources: readonly string[];
  showHelp?: boolean; // adds the crisis support lines
};

export const ARTICLES: readonly Article[] = [
  {
    slug: "reels-and-sleep",
    title: ["Why Reels keep you awake", "রিলস কেন আপনাকে জাগিয়ে রাখে"],
    paragraphs: [
      [
        "Short videos never reach a natural end. The next one might be funny or surprising, and that “might be” keeps your thumb moving. People often call this a dopamine loop. That is a simplification, but the pull of an unpredictable reward is real.",
        "ছোট ভিডিওর কোনো স্বাভাবিক শেষ নেই। পরেরটা হয়তো মজার বা অবাক করা হবে, এই “হয়তো”-ই আঙুল চালু রাখে। অনেকে একে ডোপামিন লুপ বলেন। কথাটা সরলীকরণ, তবে অনিশ্চিত পুরস্কারের টান সত্যি।",
      ],
      [
        "Many of us also stay up to reclaim a bit of time after a full day. It isn't weak will. You may just need rest that feels like it belongs to you.",
        "সারাদিনের ব্যস্ততার পর নিজের একটু সময় ফিরে পেতেও আমরা জেগে থাকি। এটা দুর্বল ইচ্ছাশক্তি নয়। হয়তো আপনার এমন বিশ্রাম দরকার, যা একান্ত নিজের।",
      ],
    ],
    step: ["Tonight, charge your phone out of arm's reach.", "আজ রাতে হাতের নাগালের বাইরে ফোন চার্জ দিন।"],
    sources: [
      "Kroese FM et al. Bedtime procrastination. Frontiers in Psychology, 2014.",
      "Exelmans L, Van den Bulck J. Bedtime mobile phone use and sleep in adults. Social Science & Medicine, 2016.",
    ],
  },
  {
    slug: "blue-light",
    title: ["Blue light and melatonin", "নীল আলো আর মেলাটোনিন"],
    paragraphs: [
      [
        "Melatonin is a hormone that rises in the evening and tells your body that night has come. Bright light, especially bluish light, can delay that signal.",
        "মেলাটোনিন এমন এক হরমোন, যা সন্ধ্যায় বাড়ে আর শরীরকে জানায় রাত হয়েছে। উজ্জ্বল আলো, বিশেষ করে নীলচে আলো, এই সংকেত পিছিয়ে দিতে পারে।",
      ],
      [
        "Night mode helps a little, but it doesn't make a screen sleep-friendly. What you're watching keeps your mind busy too. Dimmer light and a quieter activity do more.",
        "নাইট মোড কিছুটা সাহায্য করে, তবে তাতে স্ক্রিন ঘুমের উপযোগী হয়ে যায় না। যা দেখছেন, তা মনকেও ব্যস্ত রাখে। কম আলো আর শান্ত কোনো কাজ বেশি উপকারী।",
      ],
    ],
    step: ["Dim your room lights an hour before bed.", "ঘুমের এক ঘণ্টা আগে ঘরের আলো কমিয়ে দিন।"],
    sources: ["Chang AM et al. Evening use of light-emitting eReaders negatively affects sleep. PNAS, 2015."],
  },
  {
    slug: "how-much-sleep",
    title: ["How much sleep do you need?", "আপনার কতটা ঘুম দরকার?"],
    paragraphs: [
      [
        "Most adults do best with 7 hours or more. Teenagers usually need 8 to 10. Some people need a bit more than others.",
        "বেশিরভাগ প্রাপ্তবয়স্কের ৭ ঘণ্টা বা তার বেশি ঘুমে ভালো থাকে। কিশোর-কিশোরীদের সাধারণত ৮ থেকে ১০ ঘণ্টা লাগে। কারও কারও একটু বেশি লাগে।",
      ],
      [
        "A regular wake time matters as much as the number. Notice how you feel in the afternoon: heavy eyes and short temper can mean you need more.",
        "ঘণ্টার হিসাবের মতোই জরুরি রোজ একই সময়ে ওঠা। বিকেলে কেমন লাগে খেয়াল করুন: চোখ ভারী আর মেজাজ খিটখিটে হলে হয়তো আরও ঘুম দরকার।",
      ],
    ],
    step: ["Choose one wake time and keep it for a week.", "ওঠার একটা সময় ঠিক করে এক সপ্তাহ ধরে রাখুন।"],
    sources: [
      "Watson NF et al. Recommended amount of sleep for a healthy adult. Sleep, 2015.",
      "Paruthi S et al. Recommended amount of sleep for pediatric populations. Journal of Clinical Sleep Medicine, 2016.",
    ],
  },
  {
    slug: "night-anxiety",
    title: ["Anxiety at night: what to do", "রাতে দুশ্চিন্তা হলে কী করবেন"],
    paragraphs: [
      [
        "In the quiet, worries can sound louder. Trying hard to force sleep often makes them louder still.",
        "নীরবতায় চিন্তাগুলো জোরে শোনায়। জোর করে ঘুমাতে চাইলে অনেক সময় আরও বাড়ে।",
      ],
      [
        "Try breathing out slowly, longer than you breathe in. If you're still awake after about 20 minutes, get up, sit somewhere dim, and return when you feel sleepy. If this goes on for weeks, a doctor or therapist can help; a therapy called CBT-I is made for sleep trouble.",
        "শ্বাস নেওয়ার চেয়ে লম্বা সময় ধরে ছাড়ুন। প্রায় ২০ মিনিটেও ঘুম না এলে উঠে হালকা আলোয় বসুন, ঘুম পেলে ফিরে যান। কয়েক সপ্তাহ ধরে চললে ডাক্তার বা থেরাপিস্ট সাহায্য করতে পারেন; ঘুমের সমস্যার জন্য CBT-I নামে একটা থেরাপি আছে।",
      ],
    ],
    step: ["Write the worry down with one thing you can do tomorrow.", "চিন্তাটা লিখুন, সাথে কাল করতে পারেন এমন একটা কাজ।"],
    sources: ["Edinger JD et al. Behavioral and psychological treatments for chronic insomnia. Journal of Clinical Sleep Medicine, 2021."],
    showHelp: true,
  },
  {
    slug: "cha-and-coffee",
    title: ["Cha, coffee and your night", "চা, কফি আর আপনার রাত"],
    paragraphs: [
      [
        "Caffeine blocks the feeling of sleepiness, and it leaves the body slowly. In one study, a large dose even 6 hours before bed cut sleep by more than an hour.",
        "ক্যাফেইন ঘুমঘুম ভাব আটকে রাখে, আর শরীর থেকে ধীরে বের হয়। একটি গবেষণায় ঘুমের ৬ ঘণ্টা আগে বেশি মাত্রায় ক্যাফেইনেও ঘুম এক ঘণ্টার বেশি কমেছিল।",
      ],
      [
        "Cha, coffee, energy drinks and cola all count. You don't have to give them up. Just move the last one earlier.",
        "চা, কফি, এনার্জি ড্রিংক, কোলা সবই এর মধ্যে পড়ে। ছাড়তে হবে না। শুধু শেষ কাপটা আগে খান।",
      ],
    ],
    step: ["Swap your evening cha for warm water or milk today.", "আজ সন্ধ্যার চায়ের বদলে গরম পানি বা দুধ নিন।"],
    sources: ["Drake C et al. Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. Journal of Clinical Sleep Medicine, 2013."],
  },
];
