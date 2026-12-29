import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "IsItActuallyCheap — Check the price before you buy",
 description: "Independent price history, discount checks and retailer comparisons for UK shoppers."
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en-GB"><body>{children}</body></html>;
}
