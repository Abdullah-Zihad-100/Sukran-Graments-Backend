const crypto = require("crypto");

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

exports.sendPurchaseEvent = async ({ order, req }) => {
  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;
  const apiVersion = process.env.META_API_VERSION;

  if (!pixelId || !accessToken || !apiVersion) {
    console.warn("Meta CAPI credentials missing");
    return;
  }

  let phone = String(order.phone || "").replace(/\D/g, "");

  // Bangladesh phone normalization
  if (phone.startsWith("01")) phone = "88" + phone;

  const event = {
    event_name: "Purchase",
    event_time: Math.floor(Date.now() / 1000),
    event_id: String(order._id),
    action_source: "website",

    event_source_url: req.get("referer") || "https://www.sukrangarments.com/",

    user_data: {
      ...(phone ? { ph: [sha256(phone)] } : {}),
      ...(req.ip ? { client_ip_address: req.ip.replace(/^::ffff:/, "") } : {}),
      client_user_agent: req.get("user-agent") || "",
    },

    custom_data: {
      currency: "BDT",
      value: Number(order.totalPrice || 0),
      content_type: "product",
      content_ids: [String(order.product)],
      content_name: order.productName || "",
      num_items: Number(order.quantity || 1),
      order_id: String(order._id),
    },
  };

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: [event],
        }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Meta CAPI Error:", result);
      return;
    }

    console.log("Meta Purchase Sent:", result);
  } catch (error) {
    console.error("Meta CAPI Failed:", error.message);
  }
};
