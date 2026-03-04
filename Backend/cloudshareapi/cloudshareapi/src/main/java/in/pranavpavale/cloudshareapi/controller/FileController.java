package in.pranavpavale.cloudshareapi.controller;

import in.pranavpavale.cloudshareapi.documents.FileMetadataDocument;
import in.pranavpavale.cloudshareapi.documents.UserCredits;
import in.pranavpavale.cloudshareapi.dto.FileMetadataDTO;
import in.pranavpavale.cloudshareapi.repository.FileMetadataRepository;
import in.pranavpavale.cloudshareapi.service.FileMetadataService;
import in.pranavpavale.cloudshareapi.service.UserCreditsService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/files")
public class FileController {

    private final FileMetadataService fileMetadataService;
    private final UserCreditsService userCreditsService;
    private final FileMetadataRepository fileMetadataRepository;

    // Upload files
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFiles(@RequestPart("files") MultipartFile[] files) throws IOException {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();

        List<FileMetadataDTO> list = fileMetadataService.uploadFiles(clerkId, files);
        UserCredits finalCredits = userCreditsService.getUserCredits(clerkId);

        Map<String, Object> response = new HashMap<>();
        response.put("files", list);
        response.put("remainingCredits", finalCredits.getCredits());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all my files
    @GetMapping("/my")
    public ResponseEntity<?> getMyFiles() {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        List<FileMetadataDTO> files = fileMetadataService.getMyFiles(clerkId);
        return ResponseEntity.ok(files);
    }

    // Get all public files
    @GetMapping("/public")
    public ResponseEntity<?> getPublicFiles() {
        List<FileMetadataDTO> files = fileMetadataService.getPublicFiles();
        return ResponseEntity.ok(files);
    }

    // Get single file metadata
    @GetMapping("/{fileId}")
    public ResponseEntity<?> getFileById(@PathVariable String fileId) {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        FileMetadataDTO file = fileMetadataService.getFileById(fileId, clerkId);
        return ResponseEntity.ok(file);
    }

    // Download file — STRICT public/private check
    @GetMapping("/{fileId}/download")
    public ResponseEntity<?> downloadFile(@PathVariable String fileId) {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();

        try {
            // Fetch directly from repository for strict check
            FileMetadataDocument file = fileMetadataRepository.findById(fileId)
                    .orElseThrow(() -> new RuntimeException("File not found"));

            // STRICT CHECK: private files can ONLY be downloaded by owner
            if (!file.getIsPublic() && !file.getClerkId().equals(clerkId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Access denied. This file is private.");
            }

            Path filePath = Paths.get(file.getFileLocation());
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("File not found on server");
            }

            String contentType = file.getType() != null
                    ? file.getType()
                    : "application/octet-stream";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + file.getName() + "\"")
                    .body(resource);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Could not read file: " + e.getMessage());
        }
    }

    // Toggle public/private
    @PatchMapping("/{fileId}/visibility")
    public ResponseEntity<?> toggleVisibility(@PathVariable String fileId) {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        FileMetadataDTO updated = fileMetadataService.toggleVisibility(fileId, clerkId);
        return ResponseEntity.ok(updated);
    }

    // Delete file
    @DeleteMapping("/{fileId}")
    public ResponseEntity<?> deleteFile(@PathVariable String fileId) {
        String clerkId = (String) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        fileMetadataService.deleteFile(fileId, clerkId);
        return ResponseEntity.ok("File deleted successfully");
    }


}