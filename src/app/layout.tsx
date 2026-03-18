import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/NavBar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TN Voice Skills",
  description: "AI-guided voice skill assessment in Tamil.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ta" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col antialiased text-foreground bg-background`} suppressHydrationWarning>
        <NavBar />
        <main className="flex-grow pt-16">
          {children}
        </main>
      </body>
    </html>
  );
}
