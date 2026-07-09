/* src/utils/geoUtils.js */

/**
 * Haversine Formula ကိုအသုံးပြု၍ ကိုဩဒိနိတ် နှစ်ခုကြားရှိ အကွာအဝေးအား ကီလိုမီတာဖြင့် တွက်ချက်ခြင်း
 * @param {number} lat1 - Point 1 Latitude
 * @param {number} lon1 - Point 1 Longitude
 * @param {number} lat2 - Point 2 Latitude
 * @param {number} lon2 - Point 2 Longitude
 * @returns {number} Distance in Kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;

  const R = 6371; // ကမ္ဘာမြေကြီး၏ အချင်းဝက် (Radius in Kilometers)
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return parseFloat(distance.toFixed(2)); // ဒဿမ ၂ နေရာအထိ ဖြတ်ယူသည်
};

/**
 * အကွာအဝေးအပေါ် မူတည်ပြီး ခန့်မှန်းခြေ ပို့ဆောင်ခ (Delivery Fee) တွက်ချက်ခြင်း
 * Base Fee = ၁,၅၀၀ ကျပ် + တစ်ကီလိုမီတာလျှင် ၅၀၀ ကျပ်နှုန်း
 */
export const calculateDeliveryFee = (distanceKM) => {
  if (distanceKM <= 0) return 0;
  const baseFee = 1500;
  const perKmRate = 500;
  return Math.round(baseFee + distanceKM * perKmRate);
};