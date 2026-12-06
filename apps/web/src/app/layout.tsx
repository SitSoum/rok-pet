import type { Metadata, Viewport } from "next";
import { Kantumruy_Pro, Quicksand } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import "./globals.css";
import { Providers } from "./providers";

// Quicksand for English, Kantumruy Pro for Khmer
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
    <html lang={locale} className={cn("h-full antialiased", quicksand.variable, kantumruy.variable)}>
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
