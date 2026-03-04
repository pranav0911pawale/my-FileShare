package in.pranavpavale.cloudshareapi.service;

import in.pranavpavale.cloudshareapi.documents.FileMetadataDocument;
import in.pranavpavale.cloudshareapi.dto.FileMetadataDTO;
import in.pranavpavale.cloudshareapi.repository.FileMetadataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileMetadataService {

    private final UserCreditsService userCreditsService;
    private final FileMetadataRepository fileMetadataRepository;

    public List<FileMetadataDTO> uploadFiles(String clerkId, MultipartFile[] files) throws IOException {

        if (!userCreditsService.hasEnoughCredits(clerkId, files.length)) {
            throw new RuntimeException("Not enough credits to upload files. Please purchase more credits.");
        }

        Path uploadPath = Paths.get("uploads").toAbsolutePath().normalize();
        Files.createDirectories(uploadPath);

        List<FileMetadataDocument> savedFiles = new ArrayList<>();

        for (MultipartFile file : files) {
            try {
                String originalFilename = StringUtils.cleanPath(
                        file.getOriginalFilename() != null ? file.getOriginalFilename() : "file"
                );
                String extension = "";
                int dotIndex = originalFilename.lastIndexOf('.');
                if (dotIndex > 0) {
                    extension = originalFilename.substring(dotIndex);
                }

                String fileName = UUID.randomUUID() + extension;
                Path targetLocation = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

                FileMetadataDocument fileMetadata = FileMetadataDocument.builder()
                        .fileLocation(targetLocation.toString())
                        .name(file.getOriginalFilename())
                        .size(file.getSize())
                        .type(file.getContentType())
                        .clerkId(clerkId)
                        .isPublic(false)
                        .uploadedAt(Instant.now())
                        .build();

                // FIX: save to MongoDB FIRST, then deduct credit
                FileMetadataDocument saved = fileMetadataRepository.save(fileMetadata);
                System.out.println("File saved to MongoDB: " + saved.getId()); // debug log
                userCreditsService.consumeCredit(clerkId);
                savedFiles.add(saved);

            } catch (Exception e) {
                System.err.println("Failed to save file: " + e.getMessage());
                throw new RuntimeException("Failed to upload file: " + e.getMessage());
            }
        }

        return savedFiles.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<FileMetadataDTO> getMyFiles(String clerkId) {
        return fileMetadataRepository.findByClerkId(clerkId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public FileMetadataDTO getFileById(String fileId, String clerkId) {
        FileMetadataDocument file = fileMetadataRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.getIsPublic() && !file.getClerkId().equals(clerkId)) {
            throw new RuntimeException("Access denied. This file is private.");
        }

        return mapToDTO(file);
    }

    public List<FileMetadataDTO> getPublicFiles() {
        return fileMetadataRepository.findByIsPublicTrue()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public FileMetadataDTO toggleVisibility(String fileId, String clerkId) {
        FileMetadataDocument file = fileMetadataRepository.findByIdAndClerkId(fileId, clerkId)
                .orElseThrow(() -> new RuntimeException("File not found or access denied"));

        file.setIsPublic(!file.getIsPublic());
        fileMetadataRepository.save(file);
        return mapToDTO(file);
    }

    public void deleteFile(String fileId, String clerkId) {
        FileMetadataDocument file = fileMetadataRepository.findByIdAndClerkId(fileId, clerkId)
                .orElseThrow(() -> new RuntimeException("File not found or access denied"));

        // FIX: Delete actual file from disk
        try {
            Path filePath = Paths.get(file.getFileLocation());
            Files.deleteIfExists(filePath);
            System.out.println("File deleted from disk: " + filePath);
        } catch (IOException e) {
            System.err.println("Could not delete file from disk: " + e.getMessage());
        }

        // Delete metadata from MongoDB
        fileMetadataRepository.deleteByIdAndClerkId(fileId, clerkId);
        System.out.println("File deleted from MongoDB: " + fileId);
    }

    private FileMetadataDTO mapToDTO(FileMetadataDocument doc) {
        return FileMetadataDTO.builder()
                .id(doc.getId())
                .fileLocation(doc.getFileLocation())
                .name(doc.getName())
                .size(doc.getSize())
                .type(doc.getType())
                .clerkId(doc.getClerkId())
                .isPublic(doc.getIsPublic())
                .uploadedAt(doc.getUploadedAt())
                .build();
    }

}