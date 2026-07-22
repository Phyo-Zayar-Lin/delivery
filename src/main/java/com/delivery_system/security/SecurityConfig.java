//From test(13.7)
package com.delivery_system.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity 
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final JwtAuthenticationEntryPoint jwtEntryPoint;
    private final AuthenticationProvider authenticationProvider;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configure(http))
            .exceptionHandling(exception -> exception.authenticationEntryPoint(jwtEntryPoint))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // 1. Authenticate လုပ်စရာမလိုဘဲ မည်သူမဆို (Guest) ဝင်ရောက်ခွင့်ပေးမည့် လမ်းကြောင်းများ
                .requestMatchers("/api/auth/**", "/ws/**").permitAll()
                .requestMatchers("/api/auth/public/**").permitAll() // 🎯 FIX: Guest Tracking Endpoint အား အပေါ်ဆုံးတွင် ပေးထားခြင်း
                .requestMatchers("/api/parcels/public/**").permitAll()
                
                // 2. သီးသန့် Action များအတွက် Role သတ်မှတ်ချက်များ (Controller ထဲရှိ @PreAuthorize များနှင့် ကိုက်ညီအောင် ညှိထားခြင်း)
                .requestMatchers(HttpMethod.PUT, "/api/parcels/{id}/assign").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/parcels/{id}/status").hasAnyRole("ADMIN", "DRIVER")
                
                // 3. အထွေထွေ ပါဆယ်နှင့် ဒရိုင်ဘာ လမ်းကြောင်းများ (ဒီနေရာသို့ မရောက်ခင် Public Tracking က အပေါ်မှာ Pass ဖြစ်သွားပါပြီ)
                .requestMatchers("/api/parcels/**").hasAnyRole("ADMIN", "CUSTOMER", "DRIVER")
                .requestMatchers("/api/drivers/**").hasAnyRole("ADMIN", "DRIVER", "CUSTOMER")
                
                // 4. ကျန်ရှိသော Endpoint အားလုံးကို မဖြစ်မနေ Login စစ်ဆေးခြင်း
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}

//package com.delivery_system.security;
//
//import lombok.RequiredArgsConstructor;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.http.HttpMethod;
//import org.springframework.security.authentication.AuthenticationProvider;
//import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
//import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
//import org.springframework.security.config.http.SessionCreationPolicy;
//import org.springframework.security.web.SecurityFilterChain;
//import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
//
//@Configuration
//@EnableWebSecurity
//@EnableMethodSecurity 
//@RequiredArgsConstructor
//public class SecurityConfig {
//
//    private final JwtAuthenticationFilter jwtAuthFilter;
//    private final JwtAuthenticationEntryPoint jwtEntryPoint;
//    private final AuthenticationProvider authenticationProvider; // Springက ApplicationConfig ထဲကနေ auto လှမ်းသွင်းပေးပါလိမ့်မယ်
//
//    @Bean
//    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//        http
//            .csrf(AbstractHttpConfigurer::disable)
//            .cors(cors -> cors.configure(http))
//            .exceptionHandling(exception -> exception.authenticationEntryPoint(jwtEntryPoint))
//            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
//            .authorizeHttpRequests(auth -> auth
//                .requestMatchers("/api/auth/**", "/ws/**").permitAll()
//                .requestMatchers("/api/parcels/**").hasAnyRole("ADMIN", "CUSTOMER", "DRIVER")
//                .requestMatchers(HttpMethod.PUT, "/api/parcels/{id}/assign").hasRole("ADMIN")
//                .requestMatchers(HttpMethod.PUT, "/api/parcels/{id}/status").hasAnyRole("ADMIN", "DRIVER")
//                .requestMatchers("/api/drivers/**").hasAnyRole("ADMIN", "DRIVER", "CUSTOMER")
//                .anyRequest().authenticated()
//            )
//            .authenticationProvider(authenticationProvider)
//            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
//
//        return http.build();
//    }
//}