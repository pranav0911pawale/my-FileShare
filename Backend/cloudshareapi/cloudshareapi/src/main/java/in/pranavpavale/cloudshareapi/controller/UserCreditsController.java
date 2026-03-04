package in.pranavpavale.cloudshareapi.controller;

import in.pranavpavale.cloudshareapi.documents.PaymentTransaction;
import in.pranavpavale.cloudshareapi.documents.UserCredits;
import in.pranavpavale.cloudshareapi.dto.UserCreditsDTO;
import in.pranavpavale.cloudshareapi.repository.PaymentTransactionRepository;
import in.pranavpavale.cloudshareapi.service.UserCreditsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserCreditsController {

    private final UserCreditsService userCreditsService;
    private final PaymentTransactionRepository paymentTransactionRepository;

    // GET /user/credits
    @GetMapping("/credits")
    public ResponseEntity<?> getUserCredits() {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();

            // Edge case: clerkId is null
            if (clerkId == null) {
                return ResponseEntity.status(401)
                        .body("User not authenticated");
            }

            UserCredits credits = userCreditsService.getUserCredits(clerkId);

            // Edge case: credits not found — auto creates with 5
            if (credits == null) {
                credits = userCreditsService.createInitialCredits(clerkId);
            }

            UserCreditsDTO dto = UserCreditsDTO.builder()
                    .id(credits.getId())
                    .clerkId(credits.getClerkId())
                    .credits(credits.getCredits())
                    .plan(credits.getPlan())
                    .build();

            return ResponseEntity.ok(dto);

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Failed to fetch credits: " + e.getMessage());
        }
    }

    // GET /user/payments — get payment history
    @GetMapping("/payments")
    public ResponseEntity<?> getPaymentHistory() {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();

            // Edge case: clerkId is null
            if (clerkId == null) {
                return ResponseEntity.status(401)
                        .body("User not authenticated");
            }

            List<PaymentTransaction> transactions =
                    paymentTransactionRepository.findByClerkId(clerkId);

            // Edge case: no transactions found
            if (transactions == null || transactions.isEmpty()) {
                return ResponseEntity.ok(List.of());
            }

            return ResponseEntity.ok(transactions);

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Failed to fetch payment history: " + e.getMessage());
        }
    }
}
