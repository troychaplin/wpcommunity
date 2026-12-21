import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "WP Community",
    template: "%s · WP Community",
  },
  description: "Find WordPress meetup groups across Canada",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
