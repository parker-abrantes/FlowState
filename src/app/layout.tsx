import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlowState",
  description: "A first-principles uroflowmetry simulator for biomedical engineering education."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
