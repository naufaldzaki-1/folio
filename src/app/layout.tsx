import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Variable font: omitting explicit weight list downloads a single WOFF2 file
// instead of five separate static weight files.
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FOLIO: Career Development",
  description: "FOLIO career development platform",
  icons: {
    icon: [{ url: "/logo/4.png?v=2", type: "image/png" }],
    shortcut: ["/logo/4.png?v=2"],
    apple: [{ url: "/logo/4.png?v=2", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="font-sans antialiased selection:bg-primary/20 selection:text-deep">
        {children}
      </body>
    </html>
  );
}
