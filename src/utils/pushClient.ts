export interface SerializedPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function registerDormitoryServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Service Workers are not supported in this browser.");
  }
  const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  return reg;
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  if (!reg) return null;
  return reg.pushManager.getSubscription();
}

export function serializePushSubscription(
  sub: PushSubscription
): SerializedPushSubscription {
  const json = sub.toJSON();
  const p256dh = json.keys?.p256dh ?? "";
  const auth = json.keys?.auth ?? "";
  if (!sub.endpoint || !p256dh || !auth) {
    throw new Error("Browser returned an incomplete PushSubscription.");
  }
  return {
    endpoint: sub.endpoint,
    keys: { p256dh, auth },
  };
}

export async function subscribeBrowserToWebPush(
  vapidPublicKey: string
): Promise<SerializedPushSubscription> {
  if (!isWebPushSupported()) {
    throw new Error("This browser does not support Web Push notifications.");
  }

  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error(
      "Notification permission was denied. Enable notifications in browser site settings."
    );
  }

  const reg = await registerDormitoryServiceWorker();
  const existing = await reg.pushManager.getSubscription();
  if (existing) {
    return serializePushSubscription(existing);
  }

  const appServerKey = urlBase64ToUint8Array(vapidPublicKey);
  const created = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: appServerKey as unknown as BufferSource,
  });

  return serializePushSubscription(created);
}

export async function unsubscribeBrowserFromWebPush(): Promise<string | null> {
  const existing = await getExistingPushSubscription();
  if (!existing) return null;
  const endpoint = existing.endpoint;
  await existing.unsubscribe();
  return endpoint;
}
