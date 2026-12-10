/** Browser notifications while Unwind is open. Nothing here ever throws. */

export type Permission = NotificationPermission | "unsupported";

/** "unsupported" includes iPhones and iPads where Unwind is not installed. */
export function notificationPermission(): Permission {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

/** Call only straight from a tap: browsers ignore or penalise requests made otherwise. */
export async function askNotificationPermission(): Promise<Permission> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return notificationPermission();
  }
}

export async function notify(title: string, body: string, tag: string): Promise<void> {
  if (notificationPermission() !== "granted") return;
  const options = { body, tag, icon: "/icons/icon-192.png" };
  try {
    // Android Chrome only allows notifications through the service worker.
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) return await registration.showNotification(title, options);
  } catch {
    // Fall through to the page notification.
  }
  try {
    new Notification(title, options);
  } catch {
    // Not available here; the screen still shows what happened.
  }
}
