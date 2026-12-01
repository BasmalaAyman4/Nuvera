'use client';
import { useMemo, useSyncExternalStore } from 'react';
import {
  emptyShopping,
  parseShopping,
  normalizeShopping,
  type ShoppingState,
} from './model';

const key = 'golura-shopping-v1';
const changed = 'golura-shopping-change';
const empty = JSON.stringify(emptyShopping);
let memory = empty;
let storageUnavailable = false;
function snapshot() {
  if (storageUnavailable) return memory;
  try {
    return localStorage.getItem(key) ?? empty;
  } catch {
    return memory;
  }
}
function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) {
      memory = event.newValue ?? empty;
      storageUnavailable = false;
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(changed, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(changed, callback);
  };
}
export function useShopping() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => empty);
  return useMemo(() => parseShopping(raw), [raw]);
}
export function readShopping() {
  return parseShopping(snapshot());
}
export function updateShopping(
  update: (current: ShoppingState) => ShoppingState,
) {
  const next = normalizeShopping(update(readShopping()));
  if (!next) return false;
  memory = JSON.stringify(next);
  try {
    localStorage.setItem(key, memory);
  } catch {
    storageUnavailable = true;
    /* Keep this tab usable when storage is unavailable. */
  }
  window.dispatchEvent(new Event(changed));
  return true;
}
