import type { Metadata } from "next";
import "./globals.css";
import SiteNav from "./components/SiteNav";
export const metadata: Metadata = { title: "Premier League Analytics", description: "Premier League data, standings, fixtures and analysis" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteNav />{children}</body></html>;
}
