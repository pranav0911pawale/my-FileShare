package in.pranavpavale.cloudshareapi.repository;

import in.pranavpavale.cloudshareapi.documents.FileMetadataDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface FileMetadataRepository extends MongoRepository<FileMetadataDocument, String> {

    List<FileMetadataDocument> findByClerkId(String clerkId);

    Long countByClerkId(String clerkId);

    void deleteByIdAndClerkId(String id, String clerkId);

    List<FileMetadataDocument> findByIsPublicTrue();

    Optional<FileMetadataDocument> findByIdAndClerkId(String id, String clerkId);
}