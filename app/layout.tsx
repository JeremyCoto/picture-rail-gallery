import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Picture Rail Gallery",
  description: "A gallery wall you can rearrange, right on the page.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="light">
      <body>{children}</body>
    </html>
  );
}
