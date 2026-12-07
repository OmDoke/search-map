"use client";

import * as maplibregl from "maplibre-gl";
import type { Map as MlMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type { Label } from "@/lib/types";

export type MapPlace = { slug: string; name: string; mr: string; lat: number; lng: number; score: number; label: Label; top: boolean };

type Props = {
  places: MapPlace[];
  visible: Set<string>;
  selected: string | null;
  hovered: string | null;
  onSelect: (slug: string) => void;
  onHover: (slug: string | null) => void;
};

maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

const BOUNDS: [[number, number], [number, number]] = [[72.5, 15.6], [80.9, 22.1]];

function restyle(map: MlMap) {
  for (const l of map.getStyle().layers ?? []) {
    const id = l.id.toLowerCase();
    try {
      if (l.type === "background") map.setPaintProperty(l.id, "background-color", "#f3eee4");
      else if (id.includes("water") && l.type === "fill") map.setPaintProperty(l.id, "fill-color", "#dce6e3");
      else if (id.includes("water") && l.type === "line") map.setPaintProperty(l.id, "line-color", "#c9d6d2");
      else if (/(landcover|park|wood|grass|landuse)/.test(id) && l.type === "fill") map.setPaintProperty(l.id, "fill-color", "#ebe5d6");
      else if (id.includes("building") && l.type === "fill") map.setPaintProperty(l.id, "fill-color", "#e8e1d3");
      else if (/(road|highway|transport|bridge|tunnel)/.test(id) && l.type === "line") map.setPaintProperty(l.id, "line-color", "#e2dccf");
      else if (l.type === "symbol" && /(poi|housenum|aeroway|transit)/.test(id)) map.setLayoutProperty(l.id, "visibility", "none");
      else if (l.type === "symbol") map.setPaintProperty(l.id, "text-color", "#8a8378");
    } catch {}
  }
}

async function addBoundary(map: MlMap) {
  const res = await fetch("/maharashtra.geojson").catch(() => null);
  if (!res?.ok) return;
  const mh = await res.json();
  const holes = (mh.geometry.coordinates as number[][][][]).map((poly) => poly[0]);
  map.addSource("mh", { type: "geojson", data: mh });
  map.addSource("mask", {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: { type: "Polygon", coordinates: [[[60, 5], [95, 5], [95, 30], [60, 30], [60, 5]], ...holes] },
    },
  });
  map.addLayer({ id: "mask", type: "fill", source: "mask", paint: { "fill-color": "#faf8f4", "fill-opacity": 0.55 } });
  map.addLayer({ id: "mh-line", type: "line", source: "mh", paint: { "line-color": "#14110f", "line-opacity": 0.6, "line-width": 1.5 } });
}

export default function MapView({ places, visible, selected, hovered, onSelect, onHover }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef(new Map<string, { marker: Marker; el: HTMLButtonElement }>());
  const handlers = useRef({ onSelect, onHover });
  useEffect(() => {
    handlers.current = { onSelect, onHover };
  }, [onSelect, onHover]);

  useEffect(() => {
    if (!box.current) return;
    const m = new maplibregl.Map({
      container: box.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      bounds: BOUNDS,
      fitBoundsOptions: { padding: 24 },
      maxBounds: [[68, 12], [86, 25]],
      minZoom: 5,
      maxZoom: 13,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    });
    m.touchZoomRotate.disableRotation();
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      restyle(m);
      addBoundary(m);
    });
    const zoomFlag = () => {
      if (box.current) box.current.dataset.zoomed = String(m.getZoom() >= 8);
    };
    m.on("zoomend", zoomFlag);

    for (const p of places) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin";
      el.dataset.label = p.label;
      el.dataset.top = String(p.top);
      el.setAttribute("aria-label", `${p.name}, score ${p.score}`);
      el.innerHTML = `<span class="dot"></span><span class="txt"><span class="en-only"></span><span class="mr-only deva"></span> · <span class="tabular"></span></span>`;
      const [en, mr, sc] = el.querySelectorAll<HTMLSpanElement>(".en-only, .mr-only, .tabular");
      en.textContent = p.name;
      mr.textContent = p.mr;
      sc.textContent = String(p.score);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        handlers.current.onSelect(p.slug);
      });
      el.addEventListener("mouseenter", () => handlers.current.onHover(p.slug));
      el.addEventListener("mouseleave", () => handlers.current.onHover(null));
      const marker = new maplibregl.Marker({ element: el, anchor: "left", offset: [-7, 0] }).setLngLat([p.lng, p.lat]).addTo(m);
      markers.current.set(p.slug, { marker, el });
    }
    map.current = m;
    const ms = markers.current;
    return () => {
      ms.clear();
      m.remove();
      map.current = null;
    };
  }, [places]);

  useEffect(() => {
    for (const [slug, { el }] of markers.current) el.toggleAttribute("hidden", !visible.has(slug));
  }, [visible]);

  useEffect(() => {
    for (const [slug, { el }] of markers.current) el.setAttribute("data-active", String(slug === selected || slug === hovered));
  }, [selected, hovered]);

  useEffect(() => {
    const p = places.find((x) => x.slug === selected);
    if (p && map.current) {
      map.current.flyTo({ center: [p.lng, p.lat], zoom: Math.max(map.current.getZoom(), 8.5), duration: 600, essential: false });
    }
  }, [selected, places]);

  return <div ref={box} className="h-full w-full" aria-label="Map of Maharashtra weekend demand" role="region" />;
}
