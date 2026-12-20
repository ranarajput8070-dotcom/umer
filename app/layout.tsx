import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Eleganza | Where Style Meets Elegance",
  description: "Shop elegant handbags, backpacks and everyday bags at Eleganza."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}