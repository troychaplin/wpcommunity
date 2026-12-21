// The network map on the homepage and /groups.
import type { MapLine, MapStation } from "@troychaplin/community-ui";

/*
  The network map is a schematic, like a transit map, so its stations are placed by hand on a
  1440 × 420 grid rather than by latitude and longitude. Each key is a group slug: the station's
  name, code and link come from that group. A group with no entry here isn't drawn on the map.
*/
export const networkMap: {
  width: number;
  height: number;
  /** Top-left corner of the next-meetup callout on /groups, in the empty sky over BC */
  callout: { x: number; y: number };
  stations: Record<string, Pick<MapStation, "x" | "y" | "label" | "featured">>;
  lines: MapLine[];
} = {
  width: 1440,
  height: 420,
  callout: { x: 150, y: 40 },
  stations: {
    victoria: { x: 110, y: 330, label: "below" },
    vancouver: { x: 180, y: 260, label: "above" },
    kelowna: { x: 290, y: 260, label: "below" },
    calgary: { x: 420, y: 260, label: "below" },
    edmonton: { x: 460, y: 170, label: "above" },
    regina: { x: 600, y: 260, label: "below" },
    saskatoon: { x: 640, y: 170, label: "above" },
    winnipeg: { x: 760, y: 260, label: "below" },
    sudbury: { x: 960, y: 260, label: "above" },
    london: { x: 910, y: 350, label: "below" },
    waterloo: { x: 975, y: 350, label: "above" },
    toronto: { x: 1040, y: 350, label: "below" },
    ottawa: { x: 1130, y: 260, label: "above", featured: true },
    montreal: { x: 1210, y: 260, label: "below" },
    quebec: { x: 1250, y: 170, label: "above" },
    moncton: { x: 1290, y: 260, label: "above" },
    halifax: { x: 1370, y: 260, label: "below" },
  },
  lines: [
    { id: "bc", region: "bc", path: "M110 330 L180 260 L340 260" },
    {
      id: "prairies",
      region: "prairies",
      path: "M340 260 L820 260 M420 260 L420 210 L460 170 M600 260 L600 210 L640 170",
    },
    { id: "ontario", region: "ontario", path: "M820 260 L1130 260 M820 260 L910 350 L1040 350 L1130 260" },
    { id: "quebec", region: "quebec", path: "M1130 260 L1250 260 M1210 260 L1210 210 L1250 170" },
    { id: "atlantic", region: "atlantic", path: "M1250 260 L1370 260" },
  ],
};
