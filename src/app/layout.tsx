import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Split the Bill — Fair Bill Splitting Calculator",
  description:
    "Easily split restaurant bills, group expenses, and shared costs among friends. Supports equal and itemized splits with tip and tax calculation.",
  keywords: [
    "bill splitter",
    "split the bill",
    "restaurant bill calculator",
    "group expense",
    "tip calculator",
  ],
  openGraph: {
    title: "Split the Bill — Fair Bill Splitting Calculator",
    description:
      "Easily split restaurant bills and group expenses. Equal or itemized splits with tip & tax support.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
