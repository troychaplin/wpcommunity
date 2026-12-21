"use client";

// community-ui renders its links through LinkProvider. Handing it next/link gives them client-side
// navigation and prefetching. A Server Component can't pass a component like Link to a Client
// Component, so the provider lives in this client file and the root layout renders it.
import { LinkProvider } from "@troychaplin/community-ui";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// next/link requires an href, which a plain anchor doesn't, so an anchor without one stays plain
function RouterLink({ href, ...rest }: ComponentProps<"a">) {
  return href ? <Link href={href} {...rest} /> : <a {...rest} />;
}

export function Providers({ children }: { children: ReactNode }) {
  return <LinkProvider component={RouterLink}>{children}</LinkProvider>;
}
