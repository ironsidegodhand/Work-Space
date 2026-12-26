import nodemailer from "nodemailer";

type PaymentStatus = "PENDING" | "APPROVED" | "REJECTED";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);

function mailer() {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, EMAIL_FROM } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !EMAIL_FROM) return null;
  return { from: EMAIL_FROM, transporter: nodemailer.createTransport({ service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } }) };
}

function paymentEmail({ name, amount, credits, packageId, status, transactionHash, network, admin = false, userId, userEmail }: { name?: string; amount: number; credits?: number; packageId: string; status: PaymentStatus; transactionHash: string; network: string; admin?: boolean; userId?: string; userEmail?: string }) {
  const safeName = escapeHtml(name || "there");
  const safePackage = escapeHtml(packageId);
  const safeHash = escapeHtml(transactionHash);
  const safeNetwork = escapeHtml(network);
  const statusLabel = status === "PENDING" ? "Processing" : status[0] + status.slice(1).toLowerCase();
  const statusColor = status === "APPROVED" ? "#087f5b" : status === "REJECTED" ? "#b42318" : "#a15c00";
  const statusBackground = status === "APPROVED" ? "#e6fcf5" : status === "REJECTED" ? "#fff1f0" : "#fff8e1";
  const message = admin ? "A new payment is waiting for your review." : status === "PENDING" ? "We received your payment details and they are now being reviewed. Your credits will be added after approval." : status === "APPROVED" ? `${credits} credits have been added to your account and are ready to use.` : "This payment was rejected. Please review the details or contact support if you believe this was a mistake.";
  const details = [`<tr><td>Package</td><td><strong>${safePackage}</strong></td></tr>`, `<tr><td>Amount</td><td><strong>$${amount}</strong></td></tr>`, `<tr><td>Network</td><td>${safeNetwork}</td></tr>`, `<tr><td>Transaction ID</td><td style="word-break:break-all;font-family:monospace;font-size:12px">${safeHash}</td></tr>`, `<tr><td>Status</td><td><span style="display:inline-block;padding:5px 10px;border-radius:999px;background:${statusBackground};color:${statusColor};font-weight:700">${statusLabel}</span></td></tr>`, ...(credits ? [`<tr><td>Credits added</td><td><strong>${credits}</strong></td></tr>`] : []), ...(admin ? [`<tr><td>User ID</td><td style="word-break:break-all;font-family:monospace;font-size:12px">${escapeHtml(userId || "Unavailable")}</td></tr>`, `<tr><td>User email</td><td>${escapeHtml(userEmail || "Unavailable")}</td></tr>`] : [])].join("");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const actionUrl = `${appUrl}${admin ? "/admin" : "/dashboard/credits"}`;
  const actionLabel = admin ? "Review payment" : status === "APPROVED" ? "View my credits" : "Open payment history";
  const greeting = admin ? "Hello admin" : `Hi ${safeName}`;
  return {
    text: `${greeting},\n\n${message}\n\nPayment details:\nPackage: ${packageId}\nAmount: $${amount}\nNetwork: ${network}\nTransaction ID: ${transactionHash}\nStatus: ${statusLabel}${credits ? `\nCredits added: ${credits}` : ""}${admin ? `\nUser ID: ${userId}\nUser email: ${userEmail || "Unavailable"}` : ""}\n\n${actionUrl}`,
    html: `<!doctype html><html><body style="margin:0;background:#f5f7f6;font-family:Arial,sans-serif;color:#18201d"><div style="padding:32px 16px"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #e4e9e6;border-radius:18px;overflow:hidden"><div style="padding:24px 28px;background:#14201c;color:#fff"><div style="font-size:12px;letter-spacing:2px;color:#8ce6c4;font-weight:700">DREAM CREW BOOKINGS</div><h1 style="margin:12px 0 0;font-size:25px">${admin ? "Payment review required" : `Payment ${statusLabel.toLowerCase()}`}</h1></div><div style="padding:28px"><p style="font-size:16px;margin:0 0 12px">${greeting},</p><p style="font-size:15px;line-height:1.6;margin:0 0 22px">${message}</p><table style="width:100%;border-collapse:collapse;font-size:14px"><tbody>${details}</tbody></table><a href="${escapeHtml(actionUrl)}" style="display:inline-block;margin-top:26px;padding:13px 18px;border-radius:9px;background:#087f5b;color:#fff;text-decoration:none;font-weight:700">${actionLabel}</a><p style="margin:26px 0 0;color:#718078;font-size:12px;line-height:1.5">If you did not submit this payment, please contact support. This is an automated notification from Dream Crew Bookings.</p></div></div></div></body></html>`,
  };
}

export async function sendPaymentStatusEmail(args: { to: string; name: string; amount: number; credits?: number; packageId: string; status: PaymentStatus; transactionHash: string; network: string }) {
  const config = mailer();
  if (!config) { console.warn("Payment status email skipped: Gmail SMTP is not configured."); return; }
  const content = paymentEmail(args);
  await config.transporter.sendMail({ from: config.from, to: args.to, subject: `Payment ${args.status === "PENDING" ? "processing" : args.status.toLowerCase()} · Dream Crew Bookings`, ...content });
}

export function sendCreditApprovalEmail(args: { to: string; name: string; credits: number; packageId: string; amount?: number; transactionHash?: string; network?: string }) {
  return sendPaymentStatusEmail({ ...args, amount: args.amount ?? args.credits, transactionHash: args.transactionHash ?? "", network: args.network ?? "", status: "APPROVED" });
}

export async function sendAdminPaymentNotification(args: { userId: string; userEmail?: string; amount: number; packageId: string; network: string; transactionHash: string }) {
  const { ADMIN_NOTIFICATION_EMAIL } = process.env;
  const config = mailer();
  if (!config || !ADMIN_NOTIFICATION_EMAIL) { console.warn("Admin payment email skipped: email configuration is incomplete."); return; }
  const content = paymentEmail({ ...args, name: "admin", status: "PENDING", admin: true });
  await config.transporter.sendMail({ from: config.from, to: ADMIN_NOTIFICATION_EMAIL, subject: `New payment awaiting approval · $${args.amount}`, ...content });
}

function payoutAddressEmail({ name, address, admin = false, userId, userEmail }: { name?: string; address: string; admin?: boolean; userId?: string; userEmail?: string }) {
  const safeName = escapeHtml(name || "there");
  const safeAddress = escapeHtml(address);
  const safeUserId = escapeHtml(userId || "Unavailable");
  const safeUserEmail = escapeHtml(userEmail || "Unavailable");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const actionUrl = `${appUrl}${admin ? "/admin" : "/dashboard"}`;
  const greeting = admin ? "Hello admin" : `Hi ${safeName}`;
  const message = admin ? "A user has submitted a Bitcoin payout address for approved work payments." : "We received your Bitcoin payout address. It will be used for approved work payments.";
  return {
    text: `${greeting},\n\n${message}\n\nBTC payout address: ${address}${admin ? `\nUser ID: ${userId}\nUser email: ${userEmail || "Unavailable"}` : ""}\n\n${actionUrl}`,
    html: `<!doctype html><html><body style="margin:0;background:#f5f7f6;font-family:Arial,sans-serif;color:#18201d"><div style="padding:32px 16px"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #e4e9e6;border-radius:18px;overflow:hidden"><div style="padding:24px 28px;background:#14201c;color:#fff"><div style="font-size:12px;letter-spacing:2px;color:#8ce6c4;font-weight:700">DREAM CREW BOOKINGS</div><h1 style="margin:12px 0 0;font-size:25px">${admin ? "New payout address received" : "Payout address received"}</h1></div><div style="padding:28px"><p style="font-size:16px;margin:0 0 12px">${greeting},</p><p style="font-size:15px;line-height:1.6;margin:0 0 22px">${message}</p><div style="padding:16px;border-radius:10px;background:#f5f7f6;font-family:monospace;font-size:14px;word-break:break-all">${safeAddress}</div>${admin ? `<p style="margin:18px 0 0;font-size:14px;line-height:1.6">User ID: ${safeUserId}<br/>User email: ${safeUserEmail}</p>` : ""}<a href="${escapeHtml(actionUrl)}" style="display:inline-block;margin-top:26px;padding:13px 18px;border-radius:9px;background:#087f5b;color:#fff;text-decoration:none;font-weight:700">${admin ? "Open admin console" : "Open my workspace"}</a><p style="margin:26px 0 0;color:#718078;font-size:12px;line-height:1.5">This is an automated notification from Dream Crew Bookings.</p></div></div></div></body></html>`,
  };
}

export async function sendPayoutAddressConfirmation(args: { to: string; name: string; address: string }) {
  const config = mailer();
  if (!config) { console.warn("Payout address email skipped: Gmail SMTP is not configured."); return; }
  await config.transporter.sendMail({ from: config.from, to: args.to, subject: "Bitcoin payout address received · Dream Crew Bookings", ...payoutAddressEmail(args) });
}

export async function sendAdminPayoutAddressNotification(args: { address: string; userId: string; userEmail: string; userName?: string }) {
  const { ADMIN_NOTIFICATION_EMAIL } = process.env;
  const config = mailer();
  if (!config || !ADMIN_NOTIFICATION_EMAIL) { console.warn("Admin payout address email skipped: email configuration is incomplete."); return; }
  await config.transporter.sendMail({ from: config.from, to: ADMIN_NOTIFICATION_EMAIL, subject: "New Bitcoin payout address received · Dream Crew Bookings", ...payoutAddressEmail({ address: args.address, admin: true, userId: args.userId, userEmail: args.userEmail, name: args.userName }) });
}

export async function sendChatMessageEmail(args: { to: string; recipientName: string; senderName: string; text: string; chatUrl: string }) {
  const config = mailer();
  if (!config) { console.warn("Chat email skipped: Gmail SMTP is not configured."); return; }
  const safeRecipient = escapeHtml(args.recipientName || "there");
  const safeSender = escapeHtml(args.senderName || "A member");
  const safeText = escapeHtml(args.text);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const actionUrl = `${appUrl}${args.chatUrl}`;
  await config.transporter.sendMail({
    from: config.from,
    to: args.to,
    subject: `New message from ${args.senderName} · Dream Crew Bookings`,
    text: `Hi ${args.recipientName || "there"},\n\n${args.senderName} sent you a new message:\n\n${args.text}\n\nOpen chat: ${actionUrl}`,
    html: `<!doctype html><html><body style="margin:0;background:#f5f7f6;font-family:Arial,sans-serif;color:#18201d"><div style="padding:32px 16px"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #e4e9e6;border-radius:18px;overflow:hidden"><div style="padding:24px 28px;background:#14201c;color:#fff"><div style="font-size:12px;letter-spacing:2px;color:#8ce6c4;font-weight:700">DREAM CREW BOOKINGS</div><h1 style="margin:12px 0 0;font-size:25px">New chat message</h1></div><div style="padding:28px"><p style="font-size:16px;margin:0 0 12px">Hi ${safeRecipient},</p><p style="font-size:15px;line-height:1.6;margin:0 0 18px"><strong>${safeSender}</strong> sent you a message:</p><div style="padding:16px;border-left:4px solid #087f5b;background:#f5f7f6;font-size:15px;line-height:1.6;white-space:pre-wrap">${safeText}</div><a href="${escapeHtml(actionUrl)}" style="display:inline-block;margin-top:26px;padding:13px 18px;border-radius:9px;background:#087f5b;color:#fff;text-decoration:none;font-weight:700">Open chat</a><p style="margin:26px 0 0;color:#718078;font-size:12px;line-height:1.5">This is an automated notification from Dream Crew Bookings.</p></div></div></div></body></html>`,
  });
}
