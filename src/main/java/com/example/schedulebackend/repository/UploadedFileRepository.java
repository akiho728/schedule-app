package com.example.schedulebackend.repository;

import com.example.schedulebackend.entity.UploadedFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UploadedFileRepository
        extends JpaRepository<UploadedFile, Long> {

    List<UploadedFile> findByUser_UserId(Long userId);
}