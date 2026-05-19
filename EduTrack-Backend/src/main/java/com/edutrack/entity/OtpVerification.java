package com.edutrack.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "otp_verification")
public class OtpVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;
    private String otp;
    private LocalDateTime expiryTime;
    private boolean used;


    public OtpVerification() {}

    public OtpVerification(Long id, String email, String otp, LocalDateTime expiryTime, boolean used) {
        this.id = id;
        this.email = email;
        this.otp = otp;
        this.expiryTime = expiryTime;
        this.used = used;
    }

    public Long getId() { return this.id; }

    public void setId(Long id) { this.id = id; }

    public String getEmail() { return this.email; }

    public void setEmail(String email) { this.email = email; }

    public String getOtp() { return this.otp; }

    public void setOtp(String otp) { this.otp = otp; }

    public LocalDateTime getExpiryTime() { return this.expiryTime; }

    public void setExpiryTime(LocalDateTime expiryTime) { this.expiryTime = expiryTime; }

    public boolean getUsed() { return this.used; }

    public void setUsed(boolean used) { this.used = used; }
}