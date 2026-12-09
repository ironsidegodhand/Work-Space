import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: "Dream Crew Bookings — Discover opportunities. Build your future.",
  description:
    "A considered freelance marketplace for ambitious teams and exceptional independent talent.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
     <ClerkProvider>
      <html lang="en">
      <body>
          <Navigation />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
