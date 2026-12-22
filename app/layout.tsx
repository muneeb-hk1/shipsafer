import type { Metadata } from "next";
import { DM_Mono, Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import NavbarWrapper from "@/components/shared/NavbarWrapper";
import AuthSessionProvider from "@/app/(auth)/Sessionprovider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShipSafer | Production Ready Shipping Software",
  description: "Catch broken flows, API failures, and regressions before they reach production.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${dmMono.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white font-sans text-[#18181b]">
        <AuthSessionProvider>
          <NavbarWrapper />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
