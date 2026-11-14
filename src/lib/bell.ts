"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getGuestBrowserClient } from "@/lib/supabase/guest-browser";

// The guest's "your order's up" bell: a sound and buzz while the page is open,
// plus Web Push so it rings with the phone locked where the browser allows.
// Browsers only allow sound after a tap, so the guest turns it on once.

export type PushState =
  | "checking"
  | "off" // Supported, not turned on yet
  | "on"
  | "denied" // The guest (or browser) said no
  | "needs-install" // iPhone in Safari: only works from the home screen
  | "unsupported"; // No push here (old browser, or not https)

export function useBell(orderIds: string[]) {
  const audio = useRef<AudioContext | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [push, setPush] = useState<PushState>("checking");
  const idsKey = orderIds.join(",");

  // If this phone already allowed notifications (say, after a reload), quietly
  // re-attach them to these orders without asking again.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const state = await currentPushState();
      if (state === "on") await saveSubscription(idsKey.split(","), false);
      if (!cancelled) setPush(state);
    })();
    return () => {
      cancelled = true;
    };
  }, [idsKey]);

  const enable = useCallback(async () => {
    // Sound: must start inside the tap.
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      playBell(audio.current, 0.25);
      setSoundOn(true);
    } catch {
      // No Web Audio; vibration and push still work.
    }
    navigator.vibrate?.(60);

    const state = await currentPushState();
    if (state === "off" || state === "on") {
      setPush((await saveSubscription(idsKey.split(","), true)) ? "on" : await currentPushState());
    } else {
      setPush(state);
    }
  }, [idsKey]);

  const ring = useCallback(() => {
    if (audio.current?.state === "running") {
      playBell(audio.current, 1);
      setTimeout(() => audio.current && playBell(audio.current, 1), 700);
    }
    navigator.vibrate?.([300, 120, 300, 120, 600]);
  }, []);

  return { soundOn, push, enable, ring };
}

async function currentPushState(): Promise<PushState> {
  if (typeof window === "undefined") return "checking";
  const supported =
    window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window &&
    "Notification" in window;
  if (!supported) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return ios && !standalone && window.isSecureContext ? "needs-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "denied";
  if (Notification.permission === "default") return "off";
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
  return subscription ? "on" : "off";
}

// Subscribes this phone (asking permission if `ask`) and links it to each
// order. Returns whether it worked.
async function saveSubscription(orderIds: string[], ask: boolean): Promise<boolean> {
  try {
    if (Notification.permission !== "granted") {
      if (!ask || (await Notification.requestPermission()) !== "granted") return false;
    }
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
    await navigator.serviceWorker.ready;
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytes(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      }));
    const { endpoint, keys } = subscription.toJSON();
    if (!endpoint || !keys?.p256dh || !keys?.auth) return false;

    const supabase = getGuestBrowserClient();
    const results = await Promise.all(
      orderIds.map((id) =>
        supabase.rpc("save_push_subscription", {
          p_order_id: id,
          p_endpoint: endpoint,
          p_p256dh: keys.p256dh,
          p_auth: keys.auth,
        }),
      ),
    );
    // An order that's already closed refuses; that's fine as long as one took.
    return results.some((r) => !r.error);
  } catch {
    return false;
  }
}

function base64UrlToBytes(value: string) {
  const base64 = (value + "=".repeat((4 - (value.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

// A dinner-bell "ding", synthesized so there's no sound file to download:
// a bright strike with a few overtones that rings out over two seconds.
function playBell(ctx: AudioContext, volume: number) {
  const now = ctx.currentTime;
  for (const [frequency, level] of [
    [830, 1],
    [1660, 0.45],
    [2490, 0.25],
    [3320, 0.12],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.5 * level * volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.3);
  }
}
