// src/lib/email.ts
// Sends transactional emails using Nodemailer.
// Works with Gmail (app password), Zoho, or any SMTP provider.
//
// Add to .env.local:
//   EMAIL_HOST=smtp.gmail.com
//   EMAIL_PORT=587
//   EMAIL_USER=yourapp@gmail.com
//   EMAIL_PASS=your-app-password   (Gmail: Settings → Security → App passwords)
//   EMAIL_FROM="Bites & Sips <yourapp@gmail.com>"

import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host:   process.env.EMAIL_HOST   ?? "smtp.gmail.com",
      port:   Number(process.env.EMAIL_PORT ?? 587),
      secure: process.env.EMAIL_PORT === "465",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const t = getTransporter();
    await t.sendMail({
      from:    process.env.EMAIL_FROM ?? "Bites & Sips <noreply@bitesandsips.com>",
      to:      options.to,
      subject: options.subject,
      html:    options.html,
      text:    options.text,
    });
    return true;
  } catch (err) {
    console.error("Email send error:", err);
    return false;
  }
}

// ─── Email Templates ──────────────────────────────────────────────────────────

export function orderConfirmationEmail(data: {
  customerName: string;
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  deliveryType: string;
  address?: string;
  appUrl: string;
}): { subject: string; html: string; text: string } {
  const itemRows = data.items
    .map((i) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;font-size:14px;color:#374151">
          ${i.name} × ${i.quantity}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;font-size:14px;color:#374151;text-align:right;font-weight:600">
          ₦${(i.price * i.quantity).toLocaleString()}
        </td>
      </tr>`)
    .join("");

  const subject = `Order confirmed — #${data.orderId.slice(-8).toUpperCase()} 🎉`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#fafaf8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #f3f4f6">

    <!-- Header -->
    <div style="background:#ea580c;padding:32px 32px 24px;text-align:center">
      <h1 style="margin:0;color:#fff;font-size:24px;font-weight:800;letter-spacing:-0.5px">Bites & Sips</h1>
      <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px">Your order is confirmed!</p>
    </div>

    <!-- Body -->
    <div style="padding:32px">
      <p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#111827">Hi ${data.customerName},</p>
      <p style="margin:0 0 24px;font-size:14px;color:#6b7280">
        Thank you for your order. We've received it and are getting it ready for you.
      </p>

      <!-- Order ID -->
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 16px;margin-bottom:24px">
        <p style="margin:0;font-size:12px;color:#9a3412;font-weight:500;text-transform:uppercase;letter-spacing:0.5px">Order reference</p>
        <p style="margin:4px 0 0;font-size:18px;font-weight:800;color:#ea580c;font-family:monospace">
          #${data.orderId.slice(-8).toUpperCase()}
        </p>
      </div>

      <!-- Items -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        <tr>
          <th style="text-align:left;font-size:12px;font-weight:600;color:#9ca3af;padding-bottom:8px;text-transform:uppercase;letter-spacing:0.5px">Item</th>
          <th style="text-align:right;font-size:12px;font-weight:600;color:#9ca3af;padding-bottom:8px;text-transform:uppercase;letter-spacing:0.5px">Amount</th>
        </tr>
        ${itemRows}
        <tr>
          <td style="padding:8px 0;font-size:13px;color:#9ca3af">Delivery fee</td>
          <td style="padding:8px 0;font-size:13px;color:#9ca3af;text-align:right">
            ${data.deliveryFee > 0 ? `₦${data.deliveryFee.toLocaleString()}` : "Free (pickup)"}
          </td>
        </tr>
        <tr>
          <td style="padding:12px 0 0;font-size:16px;font-weight:700;color:#111827">Total</td>
          <td style="padding:12px 0 0;font-size:16px;font-weight:700;color:#ea580c;text-align:right">
            ₦${data.total.toLocaleString()}
          </td>
        </tr>
      </table>

      ${data.address ? `
      <div style="background:#f9fafb;border-radius:12px;padding:12px 16px;margin-bottom:24px;font-size:13px;color:#6b7280">
        <strong style="color:#374151;display:block;margin-bottom:4px">Delivery address</strong>
        ${data.address}
      </div>` : ""}

      <!-- CTA -->
      <a href="${data.appUrl}/orders/${data.orderId}"
        style="display:block;background:#ea580c;color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;margin-bottom:24px">
        Track your order →
      </a>

      <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center">
        Questions? Reply to this email and we'll help you out.
      </p>
    </div>

    <!-- Footer -->
    <div style="padding:16px 32px;background:#fafaf8;border-top:1px solid #f3f4f6;text-align:center">
      <p style="margin:0;font-size:12px;color:#9ca3af">
        Bites & Sips · Fresh eatery food delivered to your door
      </p>
    </div>
  </div>
</body>
</html>`;

  const text = `
Order confirmed — #${data.orderId.slice(-8).toUpperCase()}

Hi ${data.customerName},

Thank you for your order! Here's your summary:

${data.items.map((i) => `${i.name} × ${i.quantity} — ₦${(i.price * i.quantity).toLocaleString()}`).join("\n")}

Delivery fee: ${data.deliveryFee > 0 ? `₦${data.deliveryFee.toLocaleString()}` : "Free"}
Total: ₦${data.total.toLocaleString()}

Track your order: ${data.appUrl}/orders/${data.orderId}

Thanks,
Bites & Sips
  `.trim();

  return { subject, html, text };
}

export function orderStatusEmail(data: {
  customerName: string;
  orderId: string;
  status: string;
  appUrl: string;
}): { subject: string; html: string } | null {
  const messages: Record<string, { subject: string; body: string; emoji: string }> = {
    CONFIRMED:        { emoji: "✅", subject: "Your order is confirmed",        body: "Great news! We've confirmed your order and are starting to prepare it." },
    PREPARING:        { emoji: "👨‍🍳", subject: "We're cooking your order",        body: "Your food is being freshly prepared right now. Won't be long!" },
    READY:            { emoji: "📦", subject: "Your order is ready!",            body: "Your order has been packed and is ready for delivery/pickup." },
    OUT_FOR_DELIVERY: { emoji: "🛵", subject: "Your order is on the way!",       body: "Your rider is heading to your location. Get ready!" },
    DELIVERED:        { emoji: "🎉", subject: "Order delivered — enjoy!",        body: "Your order has been delivered. We hope you enjoy your meal!" },
    CANCELLED:        { emoji: "❌", subject: "Your order has been cancelled",   body: "Unfortunately your order was cancelled. If you were charged, a refund will be processed." },
  };

  const msg = messages[data.status];
  if (!msg) return null;

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#fafaf8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #f3f4f6">
    <div style="background:#ea580c;padding:24px 32px;text-align:center">
      <div style="font-size:36px">${msg.emoji}</div>
      <h1 style="margin:8px 0 0;color:#fff;font-size:20px;font-weight:700">${msg.subject}</h1>
    </div>
    <div style="padding:32px">
      <p style="margin:0 0 16px;font-size:15px;color:#374151">Hi ${data.customerName},</p>
      <p style="margin:0 0 24px;font-size:14px;color:#6b7280">${msg.body}</p>
      <a href="${data.appUrl}/orders/${data.orderId}"
        style="display:block;background:#ea580c;color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none">
        View order →
      </a>
    </div>
  </div>
</body>
</html>`;

  return { subject: `${msg.emoji} ${msg.subject} — #${data.orderId.slice(-8).toUpperCase()}`, html };
}
