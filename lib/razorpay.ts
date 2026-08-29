import Razorpay from "razorpay";
export function razorpay() {
  const key_id=process.env.RAZORPAY_KEY_ID, key_secret=process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) throw new Error("Razorpay server credentials are not configured.");
  return new Razorpay({ key_id, key_secret });
}
