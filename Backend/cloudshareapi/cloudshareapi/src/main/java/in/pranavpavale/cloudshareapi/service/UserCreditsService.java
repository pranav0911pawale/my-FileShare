package in.pranavpavale.cloudshareapi.service;

import in.pranavpavale.cloudshareapi.documents.UserCredits;
import in.pranavpavale.cloudshareapi.repository.UserCreditsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserCreditsService {

    private final UserCreditsRepository userCreditsRepository;

    public UserCredits createInitialCredits(String clerkId) {
        UserCredits userCredits = UserCredits.builder()
                .clerkId(clerkId)
                .credits(5)
                .plan("BASIC")
                .build();
        return userCreditsRepository.save(userCredits);
    }

    public UserCredits getUserCredits(String clerkId) {
        return userCreditsRepository.findByClerkId(clerkId)
                .orElseGet(() -> createInitialCredits(clerkId));
    }

    public boolean hasEnoughCredits(String clerkId, int requiredCredits) {
        UserCredits userCredits = getUserCredits(clerkId);
        return userCredits.getCredits() >= requiredCredits;
    }

    public UserCredits consumeCredit(String clerkId) {
        UserCredits userCredits = getUserCredits(clerkId);

        if (userCredits.getCredits() <= 0) {
            throw new RuntimeException("No credits remaining. Please purchase more credits.");
        }

        userCredits.setCredits(userCredits.getCredits() - 1);
        return userCreditsRepository.save(userCredits);
    }
    public UserCredits addCredits(String clerkId, int creditsToAdd) {
        UserCredits userCredits = getUserCredits(clerkId);

        // Edge case: credits is null
        if (userCredits.getCredits() == null) {
            userCredits.setCredits(creditsToAdd);
        } else {
            userCredits.setCredits(userCredits.getCredits() + creditsToAdd);
        }

        return userCreditsRepository.save(userCredits);
    }
}