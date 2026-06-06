import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import "./globals.css";
export const metadata: Metadata = {
  title: "GovernX — DAO Governance",
  description: "Decentralized governance on Base Sepolia. Propose, vote, and execute with ERC20Votes + Governor.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#030712] min-h-screen">
        <Providers><Navbar /><main className="pt-16">{children}</main></Providers>
      </body>
    </html>
  );
}
