package com.edutrack.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "announcements")
public class Announcement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDate postDate;

    private String postedBy; // e.g., "Admin", "Teacher - John Doe"

    @Lob
    private byte[] documentData;

    private String documentName;
    private String documentType;

    public Announcement() {}

    public Announcement(Integer id, String title, String description, LocalDate postDate, String postedBy, byte[] documentData, String documentName, String documentType) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.postDate = postDate;
        this.postedBy = postedBy;
        this.documentData = documentData;
        this.documentName = documentName;
        this.documentType = documentType;
    }

    public Integer getId() { return this.id; }
    public void setId(Integer id) { this.id = id; }

    public String getTitle() { return this.title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return this.description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getPostDate() { return this.postDate; }
    public void setPostDate(LocalDate postDate) { this.postDate = postDate; }

    public String getPostedBy() { return this.postedBy; }
    public void setPostedBy(String postedBy) { this.postedBy = postedBy; }

    public byte[] getDocumentData() { return this.documentData; }
    public void setDocumentData(byte[] documentData) { this.documentData = documentData; }

    public String getDocumentName() { return this.documentName; }
    public void setDocumentName(String documentName) { this.documentName = documentName; }

    public String getDocumentType() { return this.documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
}
