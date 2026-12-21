"use client";

// The site header and the mobile menu it opens. Pass it to a hero's `header` slot: the menu is a
// fixed full-screen dialog, so it can render beside the header there. The link to the section
// you're in is marked current, so /groups/ottawa marks Meetups.
import { MobileMenu, SiteHeader, type NavLink } from "@troychaplin/community-ui";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { mobileMenu, siteHeader } from "@/content/site";

const markCurrent = (links: NavLink[], pathname: string) =>
  links.map((link) => ({ ...link, current: pathname === link.href || pathname.startsWith(`${link.href}/`) }));

export function SiteNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <SiteHeader
        {...siteHeader}
        links={markCurrent(siteHeader.links, pathname)}
        menuId="site-menu"
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen(true)}
      />
      <MobileMenu
        {...mobileMenu}
        links={markCurrent(mobileMenu.links, pathname)}
        id="site-menu"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
}
