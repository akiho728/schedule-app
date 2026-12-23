package com.example.schedulebackend.controller;

import com.example.schedulebackend.entity.UploadedFile;
import com.example.schedulebackend.service.UploadedFileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "http://localhost:5173")
public class UploadedFileController {

    private final UploadedFileService uploadedFileService;

    public UploadedFileController(UploadedFileService uploadedFileService) {
        this.uploadedFileService = uploadedFileService;
    }

    @PostMapping
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam Long userId) {

        try {
            UploadedFile uploadedFile =
                    uploadedFileService.saveFile(file, userId);

            return ResponseEntity.ok(uploadedFile);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("ファイルのアップロードに失敗しました");
        }
    }
}