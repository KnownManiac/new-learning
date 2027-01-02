import type { Metadata, Viewport } from "next";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "./globals.css";
import { AppState } from "@/components/AppState";
import { Toasts } from "@/components/Shell";
import { MusicByRoute } from "@/components/Music";
import { WorldVeil } from "@/components/worlds/Veil";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Learn how AI works",
  description: "Short lessons, talking gatekeepers and worlds to light up.",
};

export const viewport: Viewport = {
  themeColor: "#0B1426",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-dvh"><AppState>{children}<Toasts /><Suspense fallback={null}><MusicByRoute /><WorldVeil /></Suspense></AppState></body>
    </html>
  );
}
