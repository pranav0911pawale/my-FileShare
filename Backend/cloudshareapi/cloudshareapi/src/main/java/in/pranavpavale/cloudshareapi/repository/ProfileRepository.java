package in.pranavpavale.cloudshareapi.repository;

import in.pranavpavale.cloudshareapi.documents.ProfileDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ProfileRepository extends MongoRepository<ProfileDocument, String> {

  Optional<ProfileDocument> findByEmail(String email);

  ProfileDocument findByClerkId(String clerkId);

  Boolean existsByClerkId(String clerkId);

  void deleteByClerkId(String clerkId);
}
