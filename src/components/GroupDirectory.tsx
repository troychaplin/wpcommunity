"use client";

// The homepage's group cards with the region filter above them: full cards in a grid on wider
// screens, compact cards on phones. Cards arrive ready to render, in the order to show them.
import {
  Button,
  Grid,
  GroupCard,
  Icon,
  RegionFilter,
  type GroupCardProps,
  type RegionOption,
} from "@troychaplin/community-ui";
import { useState } from "react";

interface GroupDirectoryProps {
  cards: GroupCardProps[];
  options: RegionOption[];
  /** How many cards a filter shows on wide screens; phones show four */
  limit?: number;
  viewAll: { label: string; href: string };
}

export function GroupDirectory({ cards, options, limit = 6, viewAll }: GroupDirectoryProps) {
  const [region, setRegion] = useState("all");
  const shown = cards.filter((card) => region === "all" || card.region === region);

  return (
    <>
      <RegionFilter options={options} value={region} onChange={setRegion} />
      <Grid columns={3} as="ul" className="desktop-only">
        {shown.slice(0, limit).map((card) => (
          <li key={card.href}>
            <GroupCard {...card} />
          </li>
        ))}
      </Grid>
      <Grid columns={2} gap="small" as="ul" className="mobile-only">
        {shown.slice(0, 4).map((card) => (
          <li key={card.href}>
            <GroupCard {...card} variant="compact" />
          </li>
        ))}
      </Grid>
      <div className="page-center">
        <Button href={viewAll.href} variant="outline" iconEnd={<Icon name="arrow-right" size={16} />}>
          {viewAll.label}
        </Button>
      </div>
    </>
  );
}
