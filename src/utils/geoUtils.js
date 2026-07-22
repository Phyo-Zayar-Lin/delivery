/* src/utils/geoUtils.js */

/**
 * Haversine Formula ကိုအသုံးပြု၍ ကိုဩဒိနိတ် နှစ်ခုကြားရှိ အကွာအဝေးအား ကီလိုမီတာဖြင့် တွက်ချက်ခြင်း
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
 * မြို့ပြင်/နယ် (Inter-City) အတွက် မြို့အလိုက် သတ်မှတ်ထားသော Flat Rate စာရင်း
 */
export const INTER_CITY_RATES = [
  // အသွားအပြန် လမ်းကြောင်းများ (Yangon <=> နယ်မြို့များ)
  { code: 'ygn_aye', name: 'Yangon ↔️ Ayeyarwady', rate: 4000 },
  { code: 'ygn_mdy', name: 'Yangon ↔️ Mandalay', rate: 4500 },
  { code: 'ygn_bago', name: 'Yangon ↔️ Bago', rate: 4000 },
  { code: 'ygn_mon', name: 'Yangon ↔️ Mon', rate: 4500 },
  { code: 'ygn_shan', name: 'Yangon ↔️ Shan', rate: 4500 },

  // နယ်မြို့များအချင်းချင်း နှင့် မြို့တွင်းလမ်းကြောင်းများ
  { code: 'aye_bago', name: 'Ayeyarwady ↔️ Bago', rate: 4000 },
  { code: 'aye_mdy', name: 'Ayeyarwady ↔️ Mandalay', rate: 4500 },
  { code: 'aye_shan', name: 'Ayeyarwady ↔️ Shan', rate: 4500 },
  { code: 'mdy_bago', name: 'Mandalay ↔️ Bago', rate: 4500 },
  { code: 'mdy_shan', name: 'Mandalay ↔️ Shan', rate: 4000 },
  { code: 'bago_shan', name: 'Bago ↔️ Shan', rate: 4500 },

];

/**
 * 🚀 Delivery Fee တွက်ချက်ခြင်း (မြို့တွင်း သို့မဟုတ် မြို့ပြင် ခွဲခြားတွက်ချက်မှုပါဝင်သည်)
 */
export const calculateExpressFee = ({ deliveryType, distanceKM, weightCategory, targetCityCode }) => {
  let baseFee = 0;
  let distanceCost = 0;

  // Weight Surcharge တွက်ချက်ခြင်း
  let weightSurcharge = 0;
  if (weightCategory === 'medium') weightSurcharge = 700;
  if (weightCategory === 'heavy') weightSurcharge = 1500;

  // ၁။ မြို့တွင်း (Intra-City) ဖြစ်ပါက အကွာအဝေး (KM) ဖြင့်တွက်မည်
  if (deliveryType === 'intra-city') {
    if (distanceKM <= 0) return 0;
    baseFee = 1800; // Express Base၅  
    distanceCost = distanceKM * 130; // 500 MMK per KM
    return Math.round(baseFee + distanceCost + weightSurcharge);
  } 
  
  // ၂။ မြို့ပြင်/နယ် (Inter-City) ဖြစ်ပါက Flat Rate ဖြင့်တွက်မည်
  else {
    const cityRateObj = INTER_CITY_RATES.find(c => c.code === targetCityCode);
    baseFee = cityRateObj ? cityRateObj.rate : 4000; // မတွေ့ပါက Default 5,000 ကျပ်
    return Math.round(baseFee + weightSurcharge);
  }
};