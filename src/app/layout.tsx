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
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Lanternpath · How AI Works, Visually",
  description: "A quest through seven regions to find out what's inside the Black Box.",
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
      <body className="min-h-dvh"><AppState>{children}<Toasts /><Suspense fallback={null}><MusicByRoute /></Suspense></AppState></body>
    </html>
  );
}
