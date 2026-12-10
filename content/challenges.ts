type Text = readonly [en: string, bn: string];

export type Challenge = { id: string; title: Text; about: Text; tasks: readonly Text[] };

const WEEK: Text[] = [
  ["Put the phone down 10 minutes before bed.", "ঘুমের ১০ মিনিট আগে ফোন রেখে দিন।"],
  ["Make it 20 minutes tonight.", "আজ ২০ মিনিট আগে রাখুন।"],
  ["Charge your phone away from the bed.", "বিছানা থেকে দূরে ফোন চার্জ দিন।"],
  ["No phone 30 minutes before bed.", "ঘুমের ৩০ মিনিট আগে থেকে ফোন নয়।"],
  ["Turn off video autoplay in one app.", "একটা অ্যাপে ভিডিও অটোপ্লে বন্ধ করুন।"],
  ["Set a grayscale or bedtime mode for after 10 PM.", "রাত ১০টার পরের জন্য গ্রেস্কেল বা বেডটাইম মোড চালু করুন।"],
  ["Keep the phone outside the bedroom tonight.", "আজ রাতে ফোন শোবার ঘরের বাইরে রাখুন।"],
];

export const CHALLENGES: readonly Challenge[] = [
  {
    id: "phone-down-7",
    title: ["7 days: phone down", "৭ দিন: ফোন নামিয়ে রাখা"],
    about: ["One small step each night.", "প্রতি রাতে একটা ছোট পদক্ষেপ।"],
    tasks: WEEK,
  },
  {
    id: "calm-evenings-21",
    title: ["21 days: calmer evenings", "২১ দিন: শান্ত সন্ধ্যা"],
    about: ["Three weeks: the phone, the bedroom, then your day.", "তিন সপ্তাহ: ফোন, শোবার ঘর, তারপর সারাদিন।"],
    tasks: [
      ...WEEK,
      ["Dim the room lights an hour before bed.", "ঘুমের এক ঘণ্টা আগে ঘরের আলো কমান।"],
      ["Make the bedroom a little cooler or airier.", "শোবার ঘরটা একটু ঠান্ডা বা খোলামেলা করুন।"],
      ["Tidy the space around your bed.", "বিছানার আশপাশটা গুছিয়ে নিন।"],
      ["Block out one source of light or noise.", "আলো বা শব্দের একটা উৎস বন্ধ করুন।"],
      ["Read a few pages of a paper book in bed.", "বিছানায় কাগজের বইয়ের কয়েক পাতা পড়ুন।"],
      ["Do the 5-minute wind-down.", "৫ মিনিটের ঘুমের প্রস্তুতি করুন।"],
      ["No phone in bed at all tonight.", "আজ রাতে বিছানায় ফোন একদম নয়।"],
      ["Get some daylight soon after waking.", "ঘুম থেকে উঠে একটু দিনের আলোয় যান।"],
      ["Wake at your usual time, even if the night was short.", "রাত ছোট হলেও রোজকার সময়ে উঠুন।"],
      ["Have your last cha or coffee by mid-afternoon.", "শেষ চা বা কফি বিকেলের মধ্যে খান।"],
      ["Take a 10-minute walk without your phone.", "ফোন ছাড়া ১০ মিনিট হাঁটুন।"],
      ["Write tomorrow's worries down before dinner ends.", "রাতের খাবারের সময়ই কালকের চিন্তা লিখে রাখুন।"],
      ["Finish dinner 2 to 3 hours before bed.", "ঘুমের ২-৩ ঘণ্টা আগে রাতের খাবার শেষ করুন।"],
      ["Pick the two habits you want to keep.", "যে দুটো অভ্যাস রাখতে চান, বেছে নিন।"],
    ],
  },
];

export const PHONE_HELP: readonly { id: string; title: Text; steps: readonly Text[] }[] = [
  {
    id: "android",
    title: ["Set limits on Android", "অ্যান্ড্রয়েডে সীমা দিন"],
    steps: [
      ["Open Settings, then Digital Wellbeing & parental controls.", "Settings খুলে Digital Wellbeing & parental controls-এ যান।"],
      ["Open the app dashboard and set a daily timer for an app.", "অ্যাপ ড্যাশবোর্ডে গিয়ে কোনো অ্যাপে দৈনিক টাইমার দিন।"],
      ["Turn on Bedtime mode and choose its hours.", "Bedtime mode চালু করে সময় ঠিক করুন।"],
    ],
  },
  {
    id: "ios",
    title: ["Set limits on iPhone", "আইফোনে সীমা দিন"],
    steps: [
      ["Open Settings, then Screen Time.", "Settings খুলে Screen Time-এ যান।"],
      ["Use App Limits to set a daily limit.", "App Limits দিয়ে দৈনিক সীমা দিন।"],
      ["Use Downtime to quiet apps at night.", "রাতে অ্যাপ বন্ধ রাখতে Downtime ব্যবহার করুন।"],
    ],
  },
];
