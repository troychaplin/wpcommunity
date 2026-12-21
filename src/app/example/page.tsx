import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Example",
};

export default function ExamplePage() {
  return (
    <main>
      <h1>Example page</h1>
      <p>A second route, so navigation and the static export can be checked.</p>
      <p>
        <Link href="/">Back to the homepage</Link>
      </p>
    </main>
  );
}
