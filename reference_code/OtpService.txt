package com.edutrack.service;

import com.edutrack.entity.OtpVerification;
import com.edutrack.repository.OtpRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class OtpService {

    @Autowired private OtpRepository otpRepo;
    @Autowired private EmailService   emailService;

    /**
     * Generates a 6-digit OTP, stores it in the DB, and attempts to send it via email.
     * Returns an OtpResult indicating whether the email was sent successfully and the OTP itself.
     */
    public OtpResult generateAndSendOtp(String email) {
        String otp = String.valueOf(new SecureRandom().nextInt(900000) + 100000);
        otpRepo.deleteByEmail(email);

        OtpVerification otpEntity = new OtpVerification();
        otpEntity.setEmail(email);
        otpEntity.setOtp(otp);
        otpEntity.setExpiryTime(LocalDateTime.now().plusMinutes(10));
        otpEntity.setUsed(false);
        otpRepo.save(otpEntity);

        boolean emailSent = false;
        try {
            emailService.sendOtpEmail(email, otp);
            emailSent = true;
            System.out.println("[OTP] Email sent successfully to " + email + " with OTP: " + otp);
        } catch (Exception e) {
            System.out.println("[OTP] Email sending failed for " + email + ": " + e.getMessage());
            System.out.println("[OTP] OTP for " + email + " is: " + otp + " (use this to verify)");
        }
        return new OtpResult(otp, emailSent);
    }

    public boolean validateOtp(String email, String otp) {
        Optional<OtpVerification> opt = otpRepo.findTopByEmailOrderByIdDesc(email);

        if (opt.isEmpty()) {
            System.out.println("[OTP] No OTP record found for email: " + email);
            return false;
        }

        OtpVerification otpEntity = opt.get();
        System.out.println("[OTP] Found OTP for " + email + " | stored=" + otpEntity.getOtp() + " | provided=" + otp + " | used=" + otpEntity.getUsed() + " | expiry=" + otpEntity.getExpiryTime());

        if (otpEntity.getExpiryTime().isBefore(LocalDateTime.now()) || otpEntity.getUsed()) {
            System.out.println("[OTP] OTP expired or already used for: " + email);
            return false;
        }

        if (!otpEntity.getOtp().equals(otp)) {
            System.out.println("[OTP] OTP mismatch for: " + email);
            return false;
        }

        otpEntity.setUsed(true);
        otpRepo.save(otpEntity);
        System.out.println("[OTP] OTP validated successfully for: " + email);
        return true;
    }

    public OtpResult sendPasswordResetOtp(String email) {
        String otp = String.valueOf(new SecureRandom().nextInt(900000) + 100000);
        otpRepo.deleteByEmail(email);

        OtpVerification otpEntity = new OtpVerification();
        otpEntity.setEmail(email);
        otpEntity.setOtp(otp);
        otpEntity.setExpiryTime(LocalDateTime.now().plusMinutes(10));
        otpEntity.setUsed(false);
        otpRepo.save(otpEntity);

        boolean emailSent = false;
        try {
            emailService.sendPasswordResetEmail(email, otp);
            emailSent = true;
            System.out.println("[OTP] Password reset email sent to " + email + " with OTP: " + otp);
        } catch (Exception e) {
            System.out.println("[OTP] Password reset email failed for " + email + ": " + e.getMessage());
            System.out.println("[OTP] Password reset OTP for " + email + " is: " + otp + " (use this to verify)");
        }
        return new OtpResult(otp, emailSent);
    }

    /**
     * Simple result class to carry both the OTP value and whether email was sent.
     */
    public static class OtpResult {
        private final String otp;
        private final boolean emailSent;

        public OtpResult(String otp, boolean emailSent) {
            this.otp = otp;
            this.emailSent = emailSent;
        }

        public String getOtp() { return otp; }
        public boolean isEmailSent() { return emailSent; }
    }
}
