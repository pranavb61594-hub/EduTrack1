package com.edutrack.entity;

import jakarta.persistence.*;
// SDD DB: teacher_id, name, email, password, department

@Entity
@Table(name = "teachers")
public class Teacher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer teacherId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String department;


    public Teacher() {}

    public Teacher(Integer teacherId, String name, String email, String password, String department) {
        this.teacherId = teacherId;
        this.name = name;
        this.email = email;
        this.password = password;
        this.department = department;
    }

    public Integer getTeacherId() { return this.teacherId; }

    public void setTeacherId(Integer teacherId) { this.teacherId = teacherId; }

    public String getName() { return this.name; }

    public void setName(String name) { this.name = name; }

    public String getEmail() { return this.email; }

    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return this.password; }

    public void setPassword(String password) { this.password = password; }

    public String getDepartment() { return this.department; }

    public void setDepartment(String department) { this.department = department; }
}