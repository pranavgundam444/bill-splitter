# 🍽️ SplitBill — Fair Bill Splitting Calculator

A fast, mobile-friendly bill splitting calculator built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. No backend, no paid services, fully deployable on Vercel's free Hobby plan.

---

## ✨ Features

- **Equal Split** — divide the total evenly with proper paise-accurate rounding
- **Itemized / Unequal Split** — assign amounts or percentages per person, with live validation
- **Tip & Tax fields** — add tip % and GST % before splitting
- **Running total indicator** — warns when assigned amounts don't match the bill
- **Dynamic people management** — add/remove people (minimum 2)
- **Reset button** — clears all inputs in one click
- **Fully responsive** — mobile-first design, great at restaurants

---

## 🚀 Run Locally

### Prerequisites
- Node.js 18+ and npm

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/bill-splitter.git
cd bill-splitter

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Build for Production

```bash
npm run build
npm run start
```

---

## ☁️ Deploy on Vercel (Free)

1. Push this repo to GitHub (public or private).
2. Go to [vercel.com](https://vercel.com) → **Add New Project**.
3. Import your GitHub repo.
4. Leave all settings as default — Vercel auto-detects Next.js.
5. Click **Deploy**. Done! 🎉

No environment variables needed. Zero config.

---

## 🗂️ Project Structure

```
bill-splitter/
├── src/
│   └── app/
│       ├── layout.tsx       # Root layout + metadata/SEO
│       ├── page.tsx         # Main bill splitter UI
│       └── globals.css      # Design system + animations
├── public/
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Framework  | Next.js 15 (App Router)             |
| Language   | TypeScript                          |
| Styling    | Tailwind CSS v4 + Vanilla CSS       |
| Hosting    | Vercel (free Hobby plan)            |
| Backend    | None — 100% client-side             |

---

## 👤 Author

**Pranav Gundam** · pranavgundam666@gmail.com

Built for [Digital Heroes](https://digitalheroesco.com) ⚡
