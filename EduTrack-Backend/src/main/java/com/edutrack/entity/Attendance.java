package com.edutrack.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

// SDD DB: attendance_id, student_id (FK), course_id (FK), attendance_date, status

@Entity
@Table(name = "attendance")
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer attendanceId;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private LocalDate attendanceDate;

    @Column(nullable = false)
    private String status;  // "Present" or "Absent"


    public Attendance() {}

    public Attendance(Integer attendanceId, Student student, Course course, LocalDate attendanceDate, String status) {
        this.attendanceId = attendanceId;
        this.student = student;
        this.course = course;
        this.attendanceDate = attendanceDate;
        this.status = status;
    }

    public Integer getAttendanceId() { return this.attendanceId; }

    public void setAttendanceId(Integer attendanceId) { this.attendanceId = attendanceId; }

    public Student getStudent() { return this.student; }

    public void setStudent(Student student) { this.student = student; }

    public Course getCourse() { return this.course; }

    public void setCourse(Course course) { this.course = course; }

    public LocalDate getAttendanceDate() { return this.attendanceDate; }

    public void setAttendanceDate(LocalDate attendanceDate) { this.attendanceDate = attendanceDate; }

    public String getStatus() { return this.status; }

    public void setStatus(String status) { this.status = status; }
}