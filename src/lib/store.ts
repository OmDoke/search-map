"use client";

import { useSyncExternalStore } from "react";
import { isCityId, type CityId } from "./geo";

type State = { city: CityId; selected: string | null; searchOpen: boolean; onHome: boolean };

let state: State = { city: "pune", selected: null, searchOpen: false, onHome: false };
const listeners = new Set<() => void>();
const SERVER: State = state;

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(pick: (s: State) => T) {
  return useSyncExternalStore(
    subscribe,
    () => pick(state),
    () => pick(SERVER),
  );
}

export function hydrateCity() {
  try {
    const c = localStorage.getItem("sm-city");
    if (isCityId(c) && c !== state.city) set({ city: c });
  } catch {}
}

export function setCity(city: CityId) {
  set({ city });
  try {
    localStorage.setItem("sm-city", city);
  } catch {}
}

export function setOnHome(onHome: boolean) {
  set({ onHome });
}

export function selectPlace(slug: string | null) {
  set({ selected: slug });
  if (state.onHome) {
    history.replaceState(history.state, "", slug ? `/?place=${slug}` : "/");
  }
}

export function openSearch(open: boolean) {
  set({ searchOpen: open });
}

let pagesSeen = 0;

export function notePageView() {
  pagesSeen++;
}

export function canGoBack() {
  return pagesSeen > 1;
}

export function getState() {
  return state;
}

export function logEvent(e: { q: string; slug: string | null; clicked: boolean }) {
  try {
    navigator.sendBeacon?.("/api/events", JSON.stringify(e));
  } catch {}
}
