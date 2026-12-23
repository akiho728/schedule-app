package com.example.schedulebackend.service;

import com.example.schedulebackend.entity.UploadedFile;
import com.example.schedulebackend.entity.User;
import com.example.schedulebackend.repository.UploadedFileRepository;
import com.example.schedulebackend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class UploadedFileService {

    private final UploadedFileRepository uploadedFileRepository;
    private final UserRepository userRepository;

    public UploadedFileService(
            UploadedFileRepository uploadedFileRepository,
            UserRepository userRepository) {
        this.uploadedFileRepository = uploadedFileRepository;
        this.userRepository = userRepository;
    }

    public UploadedFile saveFile(MultipartFile file, Long userId)
            throws IOException {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("ユーザーが見つかりません"));

        Path uploadDir = Paths.get("uploads");
        Files.createDirectories(uploadDir);

        String originalName = file.getOriginalFilename();
        String safeName = Paths.get(
                originalName == null ? "upload" : originalName
        ).getFileName().toString();

        String storedName = java.util.UUID.randomUUID()
                + "_" + safeName;

        Path filePath = uploadDir.resolve(storedName);
        file.transferTo(filePath);

        UploadedFile uploadedFile = new UploadedFile();
        uploadedFile.setUser(user);
        uploadedFile.setFileName(safeName);
        uploadedFile.setFileType(file.getContentType());
        uploadedFile.setFilePath(filePath.toAbsolutePath().toString());

        return uploadedFileRepository.save(uploadedFile);
    }
}