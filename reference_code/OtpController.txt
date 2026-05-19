package com.edutrack.controller;

import com.edutrack.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/otp")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3006","http://localhost:5500"})
public class OtpController {

    @Autowired private OtpService otpService;

    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendOtp(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            OtpService.OtpResult result = otpService.generateAndSendOtp(email);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);

            if (result.isEmailSent()) {
                response.put("message", "OTP sent to " + email);
                response.put("emailSent", true);
            } else {
                // Email failed — return OTP directly so frontend can display it
                response.put("message", "Email service unavailable. Use the OTP shown below.");
                response.put("emailSent", false);
                response.put("otp", result.getOtp());
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Failed to generate OTP: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp   = body.get("otp");
        boolean valid = otpService.validateOtp(email, otp);
        return ResponseEntity.ok(Map.of("success", valid, "message", valid ? "OTP verified successfully" : "Invalid or expired OTP"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            OtpService.OtpResult result = otpService.sendPasswordResetOtp(email);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);

            if (result.isEmailSent()) {
                response.put("message", "Password reset OTP sent to " + email);
                response.put("emailSent", true);
            } else {
                response.put("message", "Email service unavailable. Use the OTP shown below.");
                response.put("emailSent", false);
                response.put("otp", result.getOtp());
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Failed to send OTP: " + e.getMessage()));
        }
    }
}
