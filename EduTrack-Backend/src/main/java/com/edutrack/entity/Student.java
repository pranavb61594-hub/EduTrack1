package com.edutrack.entity;

import jakarta.persistence.*;
// SDD DB: student_id, usn, name, email, password, phone, department, year, course_id

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer studentId;

    @Column(unique = true)
    private String usn;   // University Serial Number e.g. "1VE22CS001"

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String phone;

    @Column(nullable = false)
    private String department;

    @Column(name = "academic_year", nullable = false)
    private String year;   // e.g. "3rd Year"

    @ManyToOne
    @JoinColumn(name = "course_id")
    private Course course;


    public Student() {}

    public Student(Integer studentId, String usn, String name, String email, String password, String phone, String department, String year, Course course) {
        this.studentId = studentId;
        this.usn = usn;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.department = department;
        this.year = year;
        this.course = course;
    }

    public Integer getStudentId() { return this.studentId; }

    public void setStudentId(Integer studentId) { this.studentId = studentId; }

    public String getUsn() { return this.usn; }

    public void setUsn(String usn) { this.usn = usn; }

    public String getName() { return this.name; }

    public void setName(String name) { this.name = name; }

    public String getEmail() { return this.email; }

    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return this.password; }

    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return this.phone; }

    public void setPhone(String phone) { this.phone = phone; }

    public String getDepartment() { return this.department; }

    public void setDepartment(String department) { this.department = department; }

    public String getYear() { return this.year; }

    public void setYear(String year) { this.year = year; }

    public Course getCourse() { return this.course; }

    public void setCourse(Course course) { this.course = course; }
}