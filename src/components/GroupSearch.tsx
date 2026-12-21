"use client";

// The homepage search. A city, group name or station code opens that group's page; anything else,
// such as a province, region or postal code, opens the directory filtered by it.
import { SearchBar } from "@troychaplin/community-ui";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { exactGroup, type SearchableGroup } from "@/lib/search";

export function GroupSearch({ groups }: { groups: SearchableGroup[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const search = (value: string) => {
    const wanted = value.trim();
    if (!wanted) return;
    const match = exactGroup(wanted, groups);
    router.push(match ? `/groups/${match.slug}` : `/groups?${new URLSearchParams({ q: wanted })}#directory`);
  };

  return <SearchBar value={query} onChange={setQuery} onSubmit={search} />;
}
