// src/lib/push.ts
// Web Push notifications using VAPID keys.
// Customers opt-in, subscriptions stored in DB.
// Server sends push when order status changes.
//
// Setup:
//   npm install web-push
//   npx web-push generate-vapid-keys
//   Add VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL to .env.local

import webpush from "web-push";

if (
  process.env.VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY &&
  process.env.VAPID_EMAIL
) {
  webpush.setVapidDetails(
    `mailto:${process.env.VAPID_EMAIL}`,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  url?: string;
  tag?: string;
}

export async function sendPushNotification(
  subscription: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  },
  payload: PushPayload
): Promise<boolean> {
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: subscription.keys,
      },
      JSON.stringify(payload),
      { TTL: 60 * 60 } // 1 hour TTL
    );
    return true;
  } catch (err: any) {
    // 410 Gone = subscription expired, safe to delete
    if (err.statusCode === 410) return false;
    console.error("Push send error:", err.message);
    return false;
  }
}

export async function sendOrderStatusPush(
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  orderId: string,
  status: string
) {
  const messages: Record<string, { title: string; body: string }> = {
    CONFIRMED:        { title: "Order confirmed! ✅",     body: "Your order has been accepted and is being prepared." },
    PREPARING:        { title: "Cooking your order 👨‍🍳",  body: "Your food is being freshly prepared right now." },
    READY:            { title: "Order is ready! 📦",      body: "Your order is packed and ready for pickup/delivery." },
    OUT_FOR_DELIVERY: { title: "On the way! 🛵",          body: "Your rider is heading to you. Hang tight!" },
    DELIVERED:        { title: "Order delivered! 🎉",     body: "Enjoy your meal! Thank you for ordering." },
    CANCELLED:        { title: "Order cancelled ❌",       body: "Your order was cancelled. Contact us if you need help." },
  };

  const msg = messages[status];
  if (!msg) return;

  return sendPushNotification(subscription, {
    ...msg,
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-72x72.png",
    url: `/orders/${orderId}`,
    tag: `order-${orderId}`,
  });
}
