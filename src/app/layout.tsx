import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learning Tracker | Arun",
  description: "Daily micro-learning tracker for CTO-level skill building",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen" style={{ backgroundColor: "#FEFCE8" }}>
        {children}
      </body>
    </html>
  );
}
