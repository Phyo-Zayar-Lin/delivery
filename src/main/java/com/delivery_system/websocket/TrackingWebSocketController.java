package com.delivery_system.websocket;

import com.delivery_system.dto.LocationUpdateDTO;
import com.delivery_system.service.DriverService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
@Slf4j
public class TrackingWebSocketController {

    private final DriverService driverService;

    /**
     * Destination: /app/driver/update-location
     */
    @MessageMapping("/driver/update-location")
    public void handleDriverLocationPing(Principal principal, @Payload LocationUpdateDTO locationDTO) {
        if (principal == null) {
            log.error("WebSocket Telemetry Rejected: Anonymous or unauthenticated session context.");
            return;
        }

        String username = principal.getName();
        
        // 🎯 FIXED: DTO ထဲတွင် parcelId ပါဝင်လာပြီဖြစ်၍ ၎င်းကိုပါ Log ထုတ်ပြီး အသုံးပြုခြင်း
        log.info("Received real-time WebSocket GPS ping from driver [{}], Parcel [{}]: Lat {}, Lng {}", 
                username, locationDTO.getParcelId(), locationDTO.getLatitude(), locationDTO.getLongitude());

        try {
            // အကယ်၍ သင်၏ driverService.updateLocation မက်သတ်သည် အောက်ပါအတိုင်း (username, locationDTO) ကို လက်ခံပါက တိုက်ရိုက်သုံးနိုင်သည်
            driverService.updateLocation(username, locationDTO);
            
            // 💡 မှတ်ချက်။ ။ အကယ်၍ Service layer တွင် အဆင်မပြေပါက ဒေတာအချက်အလက်များကို ဤကဲ့သို့ ခွဲထုတ်ပေးနိုင်သည်-
            // driverService.updateLocation(username, locationDTO.getParcelId(), locationDTO.getLatitude(), locationDTO.getLongitude());
            
        } catch (Exception e) {
            log.error("Failed to process live tracking stream for driver [{}]: {}", username, e.getMessage());
        }
    }
}
//package com.delivery_system.websocket;
//
//import com.delivery_system.dto.LocationUpdateDTO;
//import com.delivery_system.service.DriverService;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.messaging.handler.annotation.MessageMapping;
//import org.springframework.messaging.handler.annotation.Payload;
//import org.springframework.stereotype.Controller;
//
//import java.security.Principal;
//
//@Controller
//@RequiredArgsConstructor
//@Slf4j
//public class TrackingWebSocketController {
//
//    private final DriverService driverService;
//
//    /**
//     * Destination: /app/driver/update-location
//     * 
//     * ဒရိုင်ဘာ App ကနေ WebSocket (STOMP Frame) သုံးပြီး Live GPS တည်နေရာ ပို့လိုက်တဲ့အခါ 
//     * ဒီ မက်သတ်ကနေ ကြားကဖြတ်ဖတ်ပြီး Database ထဲမှာ အော်တို သိမ်းဆည်းပေးမှာ ဖြစ်ပါတယ်။
//     * 
//     * @param principal WebSocketConfig Interceptor မှ စစ်ဆေးပေးလိုက်သော စက်ရှင်အသုံးပြုသူ (Driver)
//     * @param locationDTO ကား/ဆိုင်ကယ် ၏ လက်ရှိ လတ္တီတွဒ် နှင့် လောင်ဂျီတွဒ် တန်ဖိုးများ
//     */
//    @MessageMapping("/driver/update-location")
//    public void handleDriverLocationPing(Principal principal, @Payload LocationUpdateDTO locationDTO) {
//        if (principal == null) {
//            log.error("WebSocket Telemetry Rejected: Anonymous or unauthenticated session context.");
//            return;
//        }
//
//        String username = principal.getName();
//        log.info("Received real-time WebSocket GPS ping from driver [{}]: Lat {}, Lng {}", 
//                username, locationDTO.getLatitude(), locationDTO.getLongitude());
//
//        try {
//            // Service Layer ရှိ updateLocation ကို လှမ်းခေါ်ပြီး Database ထဲတွင် အချက်အလက်များ သိမ်းဆည်းခြင်း
//            // ထို့ပြင် Service ထဲတွင် WebSocket Topic ဆီသို့ပါ Auto-broadcast လုပ်မည့် Logic ပါဝင်ပြီးသား ဖြစ်သည်။
//            driverService.updateLocation(username, locationDTO);
//        } catch (Exception e) {
//            log.error("Failed to process live tracking stream for driver [{}]: {}", username, e.getMessage());
//        }
//    }
//}