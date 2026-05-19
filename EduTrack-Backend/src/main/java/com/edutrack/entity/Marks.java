package com.edutrack.entity;

import jakarta.persistence.*;
// SDD DB: mark_id, student_id (FK), course_id (FK), marks, grade

@Entity
@Table(name = "marks")
public class Marks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer markId;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private Integer marks;   // score out of 100

    @Column(nullable = false)
    private String grade;    // O, A+, A, B+, B


    public Marks() {}

    public Marks(Integer markId, Student student, Course course, Integer marks, String grade) {
        this.markId = markId;
        this.student = student;
        this.course = course;
        this.marks = marks;
        this.grade = grade;
    }

    public Integer getMarkId() { return this.markId; }

    public void setMarkId(Integer markId) { this.markId = markId; }

    public Student getStudent() { return this.student; }

    public void setStudent(Student student) { this.student = student; }

    public Course getCourse() { return this.course; }

    public void setCourse(Course course) { this.course = course; }

    public Integer getMarks() { return this.marks; }

    public void setMarks(Integer marks) { this.marks = marks; }

    public String getGrade() { return this.grade; }

    public void setGrade(String grade) { this.grade = grade; }
}