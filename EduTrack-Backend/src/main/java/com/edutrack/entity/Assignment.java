package com.edutrack.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

// SDD DB: assignment_id, course_id (FK), title, description, due_date

@Entity
@Table(name = "assignments")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer assignmentId;

    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Lob
    private byte[] documentData;

    private String documentName;
    private String documentType;


    public Assignment() {}

    public Assignment(Integer assignmentId, Course course, String title, String description, LocalDate dueDate, byte[] documentData, String documentName, String documentType) {
        this.assignmentId = assignmentId;
        this.course = course;
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.documentData = documentData;
        this.documentName = documentName;
        this.documentType = documentType;
    }

    public Integer getAssignmentId() { return this.assignmentId; }

    public void setAssignmentId(Integer assignmentId) { this.assignmentId = assignmentId; }

    public Course getCourse() { return this.course; }

    public void setCourse(Course course) { this.course = course; }

    public String getTitle() { return this.title; }

    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return this.description; }

    public void setDescription(String description) { this.description = description; }

    public LocalDate getDueDate() { return this.dueDate; }

    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public byte[] getDocumentData() { return this.documentData; }

    public void setDocumentData(byte[] documentData) { this.documentData = documentData; }

    public String getDocumentName() { return this.documentName; }

    public void setDocumentName(String documentName) { this.documentName = documentName; }

    public String getDocumentType() { return this.documentType; }

    public void setDocumentType(String documentType) { this.documentType = documentType; }
}