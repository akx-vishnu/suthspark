import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SuthSpark",
  description: "Find your spark, right where you work.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SuthSpark",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF4D6D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// @ts-ignore
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="h-full w-full flex flex-col bg-background text-foreground overflow-hidden">
        <main className="flex-1 w-full max-w-[430px] mx-auto bg-background relative overflow-y-auto shadow-2xl h-full flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
