package com.edutrack.entity;

import jakarta.persistence.*;
// SDD DB: course_id, course_name, credits, teacher_id (FK)

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer courseId;

    @Column(nullable = false)
    private String courseName;

    @Column(nullable = false)
    private Integer credits;

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;


    public Course() {}

    public Course(Integer courseId, String courseName, Integer credits, Teacher teacher) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.credits = credits;
        this.teacher = teacher;
    }

    public Integer getCourseId() { return this.courseId; }

    public void setCourseId(Integer courseId) { this.courseId = courseId; }

    public String getCourseName() { return this.courseName; }

    public void setCourseName(String courseName) { this.courseName = courseName; }

    public Integer getCredits() { return this.credits; }

    public void setCredits(Integer credits) { this.credits = credits; }

    public Teacher getTeacher() { return this.teacher; }

    public void setTeacher(Teacher teacher) { this.teacher = teacher; }
}