import { CITIES, driveHours, roadKm, type CityId } from "./geo";
import type { Label, PlaceView } from "./types";

const ACTIVITY: Record<string, string> = {
  fort: "Climb up, walk the gates and bastions, catch the view from the top",
  beach: "Beach walk, water sports, fresh Konkan seafood",
  religious: "Darshan — expect queues on weekends, go early",
  hill: "Viewpoints, lakes and a slow walk around the market",
  trek: "Trek the main trail, carry 2L water and snacks",
  heritage: "Explore the caves and carvings, hire a local guide",
  wildlife: "Morning safari — book permits online in advance",
  waterfall: "Walk to the falls and viewpoints; stay behind the railings in heavy rain",
  lake: "Lakeside walk, boating where allowed, and a slow lunch by the water",
  city: "Old city walk, local food and a museum or two",
};

const fmt = (mins: number) => {
  const m = ((Math.round(mins / 15) * 15) % 1440 + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export function dayPlan(p: Pick<PlaceView, "lat" | "lng" | "category" | "tags">, city: CityId, label: Label) {
  const km = roadKm(CITIES[city], p);
  const drive = Math.round(driveHours(km) * 60);
  const arrive = label === "high" ? 8.5 * 60 : 9.5 * 60;
  const leave = Math.max(5 * 60, arrive - drive);
  const reach = leave + drive;
  const key = p.category === "tourist" ? p.tags[0] : p.category;
  const headBack = Math.max(reach + 4 * 60, 16 * 60);
  return {
    km,
    twoDay: km > 320,
    steps: [
      { time: fmt(leave), text: `Leave ${CITIES[city].name}${label === "high" ? " early — it will be busy" : ""}` },
      { time: fmt(reach), text: `Reach (${km} km, ~${Math.round(drive / 30) / 2} h drive)` },
      { time: fmt(reach + 30), text: ACTIVITY[key] ?? ACTIVITY.hill },
      { time: fmt(Math.max(reach + 3 * 60, 13 * 60)), text: "Lunch at a local thali place" },
      { time: fmt(headBack), text: "Head back before the evening traffic" },
      { time: fmt(headBack + drive), text: `Home in ${CITIES[city].name}` },
    ],
  };
}
