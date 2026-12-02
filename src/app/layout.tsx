import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://amigosecreto.delfostrading.com"),
  title: {
    default: "Amigo Secreto",
    template: "%s · Amigo Secreto",
  },
  description:
    "Organiza tu amigo secreto en minutos. Sorteo secreto de verdad: ni el organizador sabe quién le toca a quién.",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Amigo Secreto",
    title: "Amigo Secreto",
    description:
      "Sorteo cifrado de punta a punta. Nadie ve el mapa completo, ni quien organiza.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Amigo Secreto",
    description:
      "Sorteo cifrado de punta a punta. Nadie ve el mapa completo, ni quien organiza.",
  },
};

export const instant = false;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
