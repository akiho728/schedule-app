package com.example.schedulebackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_results")
public class AiResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "result_id")
    private Long resultId;

    @ManyToOne
    @JoinColumn(name = "file_id", nullable = false)
    private UploadedFile file;

    @Column(name = "analysis_status", length = 30)
    private String analysisStatus;

    @Column(name = "extracted_data", columnDefinition = "JSON")
    private String extractedData;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public AiResult() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getResultId() {
        return resultId;
    }

    public UploadedFile getFile() {
        return file;
    }

    public void setFile(UploadedFile file) {
        this.file = file;
    }

    public String getAnalysisStatus() {
        return analysisStatus;
    }

    public void setAnalysisStatus(String analysisStatus) {
        this.analysisStatus = analysisStatus;
    }

    public String getExtractedData() {
        return extractedData;
    }

    public void setExtractedData(String extractedData) {
        this.extractedData = extractedData;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}