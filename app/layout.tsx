import type { Metadata } from "next";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

import "./globals.css";

export const metadata: Metadata = {
  title: "Picture Rail Gallery",
  description: "A gallery wall you can rearrange, right on the page.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes escribe la clase del tema en <html> antes de hidratar.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <ThemeToggle />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
