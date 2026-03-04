package in.pranavpavale.cloudshareapi.controller;

import in.pranavpavale.cloudshareapi.dto.PaymentDTO;
import in.pranavpavale.cloudshareapi.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // GET /payment/plans
    @GetMapping("/plans")
    public ResponseEntity<?> getPlans() {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            if (clerkId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }
            return ResponseEntity.ok(paymentService.getAllPlans());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch plans: " + e.getMessage());
        }
    }

    // POST /payment/create-order
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody PaymentDTO request) {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            if (clerkId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            // Edge case: plan not provided
            if (request.getPlan() == null || request.getPlan().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Plan is required");
            }

            // Edge case: invalid plan
            if (!paymentService.isValidPlan(request.getPlan())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Invalid plan. Choose BASIC, PRO or PREMIUM");
            }

            PaymentDTO response = paymentService.createOrder(clerkId, request.getPlan());
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to create order: " + e.getMessage());
        }
    }

    // POST /payment/verify
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentDTO request) {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            if (clerkId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            // Edge case: missing fields
            if (request.getRazorpayOrderId() == null ||
                    request.getRazorpayPaymentId() == null ||
                    request.getRazorpaySignature() == null ||
                    request.getPlan() == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Missing payment verification details");
            }

            PaymentDTO response = paymentService.verifyPayment(clerkId, request);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Payment verification failed: " + e.getMessage());
        }
    }

    // GET /payment/receipt/{paymentId}
    @GetMapping("/receipt/{paymentId}")
    public ResponseEntity<?> getReceipt(@PathVariable String paymentId) {
        try {
            String clerkId = (String) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();

            // Edge case: user not authenticated
            if (clerkId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            // Edge case: paymentId null or empty
            if (paymentId == null || paymentId.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Payment ID is required");
            }

            Map<String, Object> receipt =
                    paymentService.getPaymentReceipt(clerkId, paymentId);
            return ResponseEntity.ok(receipt);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch receipt: " + e.getMessage());
        }
    }
}


