import { Suspense } from "react";
import { TabBar, TopNav } from "@/components/Shell";
import { MarenProvider } from "@/components/road/Maren";

export default function RoadLayout({ children }: { children: React.ReactNode }) {
  return <div className="road min-h-dvh"><MarenProvider className="left-2 top-[calc(72px+var(--safe-t))] md:bottom-6 md:left-6 md:top-auto">{children}</MarenProvider><Suspense><TopNav /><TabBar /></Suspense></div>;
}
