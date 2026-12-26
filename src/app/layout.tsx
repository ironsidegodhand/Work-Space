import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { ActivationPaymentBanner } from "@/components/activation-payment-banner";
import { PayoutAddressBanner } from "@/components/payout-address-banner";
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
          <ActivationPaymentBanner />
          <PayoutAddressBanner />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
