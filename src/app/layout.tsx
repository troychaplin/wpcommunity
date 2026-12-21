import "@troychaplin/community-ui/styles.css";
import "./page-layout.css";
import type { Metadata } from "next";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "WP Community",
    template: "%s · WP Community",
  },
  description: "Find WordPress meetup groups across Canada",
  // The favicon is icon.svg in this folder, which Next links for every page
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
