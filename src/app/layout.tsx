import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureChat — Encrypted Messaging",
  description:
    "End-to-end encrypted real-time chat with group messaging and file sharing.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
