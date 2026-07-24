package com.delivery_system.model;

public enum ParcelStatus {
    PENDING,                  // Order created, not yet picked up
    ASSIGNED,                 // Driver assigned to this parcel
    PICKED_UP,                // Driver has picked up the parcel
    
    // 🚚 Inter-City / Outer City သီးသန့် အဆင့်များ
    AT_WAREHOUSE,             // ပင်မဂိုဒေါင်/Warehouse သို့ ရောက်ရှိခြင်း
    LOADING_TO_TRUCK,         // နယ်ဝေးပို့မယ့် ကားကြီးပေါ် တင်ဆောင်နေခြင်း
    IN_TRANSIT,               // လမ်းခရီးတွင်ရှိခြင်း / နယ်ဝေးသို့ ခရီးဆက်နေခြင်း
    ARRIVED_AT_GATE,          // သက်ဆိုင်ရာ မြို့နယ်ဂိတ် သို့ ရောက်ရှိခြင်း
    LOCAL_DRIVER_ASSIGNED,    // နယ်ဘက်မှ ပို့ဆောင်မယ့် Driver ကို တာဝန်ပေးခြင်း
    OUT_FOR_DELIVERY,         // Customer ဆီသို့ ပို့ဆောင်ရန် ထွက်ခွာပြီ
    
    DELIVERED,                // Parcel delivered successfully
    CANCELLED                 // Order cancelled
}
//public enum ParcelStatus {
//    PENDING,          // Order created, not yet picked up
//    ASSIGNED,         // Driver assigned to this parcel
//    PICKED_UP,        // Driver has picked up the parcel
//    IN_TRANSIT,       // Parcel is on the way
//    DELIVERED,        // Parcel delivered successfully
//    CANCELLED         // Order cancelled
//}
