// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { Toaster } from "react-hot-toast";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Bites & Sips",
    template: "%s | Bites & Sips",
  },
  description: "Fresh eatery food, snacks & drinks delivered to your door.",
  manifest: "/manifest.json",
  icons: { apple: "/icons/icon-192x192.png" },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-body antialiased">
        <Providers>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                fontFamily: "var(--font-body)",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
              },
              success: { iconTheme: { primary: "#ea580c", secondary: "#fff" } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
