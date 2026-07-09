package com.delivery_system.controller;

import com.delivery_system.dto.AuthRequest;
import com.delivery_system.dto.AuthResponse;
import com.delivery_system.dto.RegisterRequest;
import com.delivery_system.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin // Frontend configuration အဆင်ပြေစေရန် Cross-Origin ခွင့်ပြုထားခြင်း
public class AuthController {

    private final AuthService authService;

    /**
     * Public Endpoint: စနစ်အတွင်းသို့ အကောင့်အသစ် ဖွင့်လှစ်ပေးခြင်း (Sign-up)
     * အောင်မြင်ပါက အလိုအလျောက် JWT Token ပါဝင်သော ဒေတာထုပ်ကို ပြန်လည်ပေးပို့မည်။
     *
     * @param request စစ်ဆေးပြီးသား Register ဒေတာ Capsule
     * @return ResponseEntity (HTTP 201 Created)
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Public Endpoint: အကောင့်ဝင်ရောက်ခြင်း လုပ်ငန်းစဉ် (Sign-in)
     * အသုံးပြုသူ၏ စကားဝှက်မှန်ကန်ပါက Stateless Session အတွက် သက်တမ်းရှိ JWT Token ထုတ်ပေးမည်။
     *
     * @param request စစ်ဆေးပြီးသား Username နှင့် Password ဒေတာ Capsule
     * @return ResponseEntity (HTTP 200 OK)
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
}
