import type { Metadata } from "next";
import { DM_Sans, Geist, Geist_Mono, Space_Mono } from "next/font/google";
import "./globals.css";
import NavbarWrapper from "@/components/shared/NavbarWrapper";
import AuthSessionProvider from "@/app/(auth)/Sessionprovider";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${spaceMono.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#e9e9e9] font-sans text-[#3d3b4f]">
        <AuthSessionProvider>
          <NavbarWrapper />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
