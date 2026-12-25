import Navbar from "@/components/nav/Navbar";
import SmoothScroll from "@/components/motion/SmoothScroll";
import ChatDock from "@/components/chat/ChatDock";
import PageArrival from "@/components/motion/PageArrival";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <a
        href="#main"
        className="sr-only z-[200] rounded-full bg-accent px-4 py-2 text-sm font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <PageArrival />
      <Navbar />
      <main id="main" tabIndex={-1} className="relative outline-none">{children}</main>
      <ChatDock />
    </SmoothScroll>
  );
}
