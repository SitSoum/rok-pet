import type { Metadata, Viewport } from "next";
import { Kantumruy_Pro, Noto_Sans, Noto_Sans_Khmer, Quicksand } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import "./globals.css";
import { Providers } from "./providers";

// Noto Sans for English, Noto Sans Khmer for Khmer (Geist has no Khmer letters)
const noto = Noto_Sans({ subsets: ["latin"], variable: "--font-noto" });
const notoKhmer = Noto_Sans_Khmer({ subsets: ["khmer"], variable: "--font-noto-khmer" });
// New look, tried first on the phone check page: Quicksand for English, Kantumruy Pro for Khmer
const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand" });
const kantumruy = Kantumruy_Pro({ subsets: ["khmer"], variable: "--font-kantumruy" });

export const metadata: Metadata = {
  title: "Rok Pet",
  description: "Find lost pets in Phnom Penh",
};

export const viewport: Viewport = {
  themeColor: "#d93d00",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={cn("h-full antialiased", noto.variable, notoKhmer.variable, quicksand.variable, kantumruy.variable)}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <NextIntlClientProvider>
          <Providers>
            {children}
            <Toaster position="top-center" />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
