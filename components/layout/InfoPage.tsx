"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

type Text = readonly [en: string, bn: string];
type Section = { heading: Text; body: Text };
type Page = { title: Text; sections: Section[] };

const PAGES = {
  about: {
    title: ["About Unwind", "Unwind সম্পর্কে"],
    sections: [
      {
        heading: ["Why it exists", "কেন তৈরি"],
        body: [
          "Late-night scrolling steals sleep. Unwind is a quiet place that helps you put the day down: breathe, let go of worries, and rest.",
          "রাত জেগে স্ক্রল করলে ঘুম কমে যায়। Unwind একটি শান্ত জায়গা, যা আপনাকে দিনটা গুছিয়ে রাখতে সাহায্য করে: শ্বাস নিন, দুশ্চিন্তা ছেড়ে দিন, বিশ্রাম নিন।",
        ],
      },
      {
        heading: ["What it is not", "এটি যা নয়"],
        body: [
          "It is not a social network. There are no feeds, likes or endless scrolling here. If you leave quickly to sleep, that is a success.",
          "এটি কোনো সোশ্যাল নেটওয়ার্ক নয়। এখানে কোনো ফিড, লাইক বা অন্তহীন স্ক্রল নেই। আপনি তাড়াতাড়ি ঘুমাতে চলে গেলে সেটাই সাফল্য।",
        ],
      },
    ],
  },
  privacy: {
    title: ["Privacy", "গোপনীয়তা"],
    sections: [
      {
        heading: ["Your data stays with you", "আপনার তথ্য আপনার কাছেই থাকে"],
        body: [
          "Your answers, sleep logs and mood logs are stored only in this browser, on this device. There is no account and nothing is sent to us.",
          "আপনার উত্তর, ঘুম ও মনের হিসাব শুধু এই ডিভাইসের ব্রাউজারে থাকে। কোনো অ্যাকাউন্ট নেই, আমাদের কাছে কিছুই পাঠানো হয় না।",
        ],
      },
      {
        heading: ["Worries you write", "আপনার লেখা দুশ্চিন্তা"],
        body: [
          "What you write in the brain dump is not saved. It is gone once the boat floats away.",
          "ব্রেইন ডাম্পে যা লেখেন তা সংরক্ষণ করা হয় না। নৌকা ভেসে গেলে লেখাও চলে যায়।",
        ],
      },
      {
        heading: ["No tracking", "কোনো ট্র্যাকিং নেই"],
        body: [
          "No ads, no analytics, no tracking cookies. You can export or delete your data in Settings. Clearing your browser data also removes it.",
          "কোনো বিজ্ঞাপন, অ্যানালিটিক্স বা ট্র্যাকিং কুকি নেই। সেটিংস থেকে তথ্য ডাউনলোড বা মুছে ফেলতে পারবেন। ব্রাউজারের ডেটা মুছলেও এগুলো মুছে যাবে।",
        ],
      },
    ],
  },
  disclaimer: {
    title: ["Medical disclaimer", "চিকিৎসা সংক্রান্ত ঘোষণা"],
    sections: [
      {
        heading: ["Not a doctor", "আমরা ডাক্তার নই"],
        body: [
          "Unwind and “Dr. Mira” are a virtual wellness guide, not a licensed doctor. Nothing here diagnoses, treats or prescribes. The health content has not yet been reviewed by a qualified psychologist or nutritionist.",
          "Unwind ও “Dr. Mira” একটি ভার্চুয়াল সুস্থতা গাইড, লাইসেন্সপ্রাপ্ত ডাক্তার নয়। এখানকার কিছুই রোগ নির্ণয়, চিকিৎসা বা ওষুধের পরামর্শ নয়। স্বাস্থ্যবিষয়ক লেখাগুলো এখনো কোনো মনোবিজ্ঞানী বা পুষ্টিবিদ যাচাই করেননি।",
        ],
      },
      {
        heading: ["When to get help", "কখন সাহায্য নেবেন"],
        body: [
          "If sleep problems, low mood or anxiety last for weeks, please talk to a doctor or mental health professional.",
          "ঘুমের সমস্যা, মন খারাপ বা দুশ্চিন্তা কয়েক সপ্তাহ ধরে চললে ডাক্তার বা মানসিক স্বাস্থ্য বিশেষজ্ঞের সাথে কথা বলুন।",
        ],
      },
      {
        heading: ["In a crisis", "জরুরি অবস্থায়"],
        body: [
          "In an emergency call 999. In Bangladesh, Kaan Pete Roi offers emotional support on 09612-119911, 3 PM to 3 AM every day. Elsewhere, see findahelpline.com.",
          "জরুরি অবস্থায় ৯৯৯ নম্বরে কল করুন। বাংলাদেশে “কান পেতে রই” মানসিক সহায়তা দেয়: 09612-119911, প্রতিদিন বিকেল ৩টা থেকে রাত ৩টা। অন্য দেশে findahelpline.com দেখুন।",
        ],
      },
    ],
  },
} satisfies Record<string, Page>;

export function InfoPage({ page }: { page: keyof typeof PAGES }) {
  const t = useT();
  const { title, sections } = PAGES[page];
  return (
    <article className="flex flex-col gap-6">
      <h1 className="text-3xl">{t(...title)}</h1>
      {sections.map((s) => (
        <section key={s.heading[0]} className="flex flex-col gap-2">
          <h2 className="text-xl">{t(...s.heading)}</h2>
          <p className="leading-relaxed">{t(...s.body)}</p>
        </section>
      ))}
      <ul className="flex flex-wrap gap-x-4">
        {(["about", "privacy", "disclaimer"] as const)
          .filter((k) => k !== page)
          .map((k) => (
            <li key={k}>
              <Link href={`/${k}`} className="inline-flex min-h-12 min-w-12 items-center justify-center underline underline-offset-4">
                {t(...PAGES[k].title)}
              </Link>
            </li>
          ))}
      </ul>
    </article>
  );
}
