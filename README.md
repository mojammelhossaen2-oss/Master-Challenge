# Arrow Escape: Master Challenge (Simple Web Version)

এটি একটি সরল ওয়েব‑বেসড ডেমো যা "Arrow Escape" ধাঁচের লেভেল‑ভিত্তিক পাজল গেম দেখায়। উদ্দেশ্য: প্রতিটি লেভেলে প্রদত্ত "সঠিক অপসারণ ক্রম" (correct order) অনুযায়ী তীরগুলো ক্লিক করে অপসারণ করা। খেলার বৈশিষ্ট্যসমূহ:

- টাইমার প্রতি লেভেলে
- জীবন (lives)
- লক করা (locked) তীর — নির্দিষ্ট শর্তে আনলক হয় (পাশের তীর অপসারণ হলে)
- ভুল ক্লিক করলে জীবন কমে এবং লেভেল রিস্টার্ট হতে পারে

How to run
1. ফাইলগুলো একই ফোল্ডারে রাখুন: `index.html`, `style.css`, `game.js`, `README.md`
2. ব্রাউজারে `index.html` খুলুন (double-click বা `Open with`).
3. খেলুন!

Customize
- `game.js` ফাইলে `levels` অ্যারে‑তে নতুন লেভেল যোগ করে আপনি কনটেন্ট বৃদ্ধি করতে পারবেন।
- প্রতিটি লেভেল অবজেক্ট: `{ rows, cols, cells: [{dir, locked}], correctOrder: [...], time, lives }`
- `dir`: 0=up,1=right,2=down,3=left

Next steps I can help with
- GitHub রিপোজিটর‑এ এই ফাইলগুলো commit/push করা (আপনি রিপোজিটরি অ্যাক্সেস দিলে)।
- লেভেল ডিজাইন টুল, সাউন্ড/FX, স্কোর/leaderboard, responsive UI উন্নয়ন।
- Unity বা Godot ইমপ্লিমেন্টেশন চাইলে সেটার জন্য কোডও তৈরি করতে পারি.
