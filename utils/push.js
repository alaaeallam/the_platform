import webpush from "web-push";
import dbConnect from "@/utils/dbConnect";
import PushSubscription from "@/models/PushSubscription";
import User from "@/models/User";

let configured = false;
function configure() {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "https://www.raniamaged.com", pub, priv);
  configured = true;
  return true;
}

/**
 * Send a notification to subscribed devices.
 * `userIds` limits delivery to those users; otherwise every current admin.
 * Expired subscriptions are removed. Never throws.
 */
export async function notifyAdmins(payload, { userIds } = {}) {
  try {
    if (!configure()) return { sent: 0, skipped: "vapid-not-configured" };
    await dbConnect();

    // Only users who are admins *now* receive order alerts.
    const adminIds = (await User.find({ user_type: "admin" }).select("_id").lean()).map((u) => String(u._id));
    const allowed = userIds ? userIds.map(String).filter((id) => adminIds.includes(id)) : adminIds;
    if (!allowed.length) return { sent: 0 };

    const subs = await PushSubscription.find({ user: { $in: allowed } }).lean();
    const body = JSON.stringify(payload);
    let sent = 0;

    await Promise.allSettled(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, body, { TTL: 60 * 60 * 24, urgency: "high" });
          sent += 1;
        } catch (err) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            await PushSubscription.deleteOne({ _id: s._id }); // device unsubscribed / expired
          } else {
            console.error("push send failed", err?.statusCode || err?.message);
          }
        }
      }),
    );
    return { sent, total: subs.length };
  } catch (err) {
    console.error("notifyAdmins failed", err?.message);
    return { sent: 0, error: true };
  }
}
