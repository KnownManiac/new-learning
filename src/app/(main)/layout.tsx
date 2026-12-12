import { Hud, TabBar } from "@/components/Shell";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Hud />
      {children}
      <TabBar />
    </>
  );
}
