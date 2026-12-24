import type { Metadata } from "next";
import { DM_Mono, Inter } from "next/font/google";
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

export const metadata: Metadata = {
  title: "ShipSafer | An AI Release Intelligence Agent",
  description: "ShipSafer understands software changes, investigates their potential impact, validates application behaviour, and helps developers make safer release decisions.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${dmMono.variable} h-full antialiased`}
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
