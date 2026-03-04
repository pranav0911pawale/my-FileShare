package in.pranavpavale.cloudshareapi.service;

import in.pranavpavale.cloudshareapi.documents.ProfileDocument;
import in.pranavpavale.cloudshareapi.dto.ProfileDTO;
import in.pranavpavale.cloudshareapi.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;

    public ProfileDTO createProfile(ProfileDTO profileDTO) {
        if (profileRepository.existsByClerkId(profileDTO.getClerkId())) {
            return updateProfile(profileDTO);
        }

        ProfileDocument profile = ProfileDocument.builder()
                .clerkId(profileDTO.getClerkId())
                .email(profileDTO.getEmail())
                .firstName(profileDTO.getFirstName())
                .lastName(profileDTO.getLastName())
                .photoUrl(profileDTO.getPhotoUrl())
                .credits(5)
                .createdAt(Instant.now())
                .build();

        profile = profileRepository.save(profile);
        return toDTO(profile);
    }

    public ProfileDTO updateProfile(ProfileDTO profileDTO) {
        ProfileDocument existingProfile = profileRepository.findByClerkId(profileDTO.getClerkId());

        if (existingProfile == null) {
            return null;
        }

        if (profileDTO.getEmail() != null && !profileDTO.getEmail().isEmpty())
            existingProfile.setEmail(profileDTO.getEmail());

        if (profileDTO.getFirstName() != null && !profileDTO.getFirstName().isEmpty())
            existingProfile.setFirstName(profileDTO.getFirstName());

        if (profileDTO.getLastName() != null && !profileDTO.getLastName().isEmpty())
            existingProfile.setLastName(profileDTO.getLastName());

        if (profileDTO.getPhotoUrl() != null && !profileDTO.getPhotoUrl().isEmpty())
            existingProfile.setPhotoUrl(profileDTO.getPhotoUrl());

        profileRepository.save(existingProfile);
        return toDTO(existingProfile);
    }

    public boolean existsByClerkId(String clerkId) {
        return profileRepository.existsByClerkId(clerkId);
    }

    public void deleteProfile(String clerkId) {
        ProfileDocument existingProfile = profileRepository.findByClerkId(clerkId);

        if (existingProfile == null) {
            throw new RuntimeException("Profile not found with clerkId: " + clerkId);
        }

        profileRepository.deleteByClerkId(clerkId);
    }

    public ProfileDocument getCurrentProfile() {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            throw new UsernameNotFoundException("User not authenticated");
        }
        String clerkId = SecurityContextHolder.getContext().getAuthentication().getName();
        return profileRepository.findByClerkId(clerkId);
    }

    private ProfileDTO toDTO(ProfileDocument profile) {
        return ProfileDTO.builder()
                .id(profile.getId())
                .clerkId(profile.getClerkId())
                .email(profile.getEmail())
                .firstName(profile.getFirstName())
                .lastName(profile.getLastName())
                .photoUrl(profile.getPhotoUrl())
                .credits(profile.getCredits())
                .createdAt(profile.getCreatedAt())
                .build();
    }
}