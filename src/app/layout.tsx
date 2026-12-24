import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./sections.css";
import "./work.css";
import "./studio.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://uncleiked.vercel.app"),
  title: "Daniel Ikediashi — Full-stack Developer & Visual Designer",
  description: "Daniel Amechi Ikediashi is a full-stack developer, visual designer and AI prompt engineer in Lagos, Nigeria. Explore his projects, toolkit and experience.",
  authors: [{ name: "Daniel Amechi Ikediashi" }],
  twitter: { card: "summary_large_image", creator: "@danyik3d" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
