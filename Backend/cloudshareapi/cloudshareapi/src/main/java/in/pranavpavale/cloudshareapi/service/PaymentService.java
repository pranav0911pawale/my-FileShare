package in.pranavpavale.cloudshareapi.service;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import in.pranavpavale.cloudshareapi.documents.PaymentTransaction;
import in.pranavpavale.cloudshareapi.dto.PaymentDTO;
import in.pranavpavale.cloudshareapi.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private final UserCreditsService userCreditsService;
    private final PaymentTransactionRepository paymentTransactionRepository;

    // Credit plans
    private static final Map<String, Integer[]> PLANS = new HashMap<>() {{
        put("BASIC",   new Integer[]{99,  10});  // ₹99  → 10 credits
        put("PRO",     new Integer[]{199, 25});  // ₹199 → 25 credits
        put("PREMIUM", new Integer[]{499, 75});  // ₹499 → 75 credits
    }};

    // Validate plan
    public boolean isValidPlan(String plan) {
        if (plan == null || plan.isEmpty()) return false;
        return PLANS.containsKey(plan.toUpperCase());
    }

    // Get all plans
    public List<Map<String, Object>> getAllPlans() {
        List<Map<String, Object>> plans = new ArrayList<>();
        plans.add(createPlan("BASIC",   "Basic",   99,  10, "Perfect for personal use"));
        plans.add(createPlan("PRO",     "Pro",     199, 25, "Great for professionals"));
        plans.add(createPlan("PREMIUM", "Premium", 499, 75, "Best value for teams"));
        return plans;
    }

    // Create Razorpay order
    public PaymentDTO createOrder(String clerkId, String plan) throws RazorpayException {
        // Edge case: invalid plan
        if (!isValidPlan(plan)) {
            throw new RuntimeException("Invalid plan: " + plan);
        }

        Integer[] planDetails = PLANS.get(plan.toUpperCase());
        int amount  = planDetails[0];
        int credits = planDetails[1];

        // Edge case: Razorpay client creation fails
        RazorpayClient razorpay;
        try {
            razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
        } catch (RazorpayException e) {
            throw new RuntimeException("Failed to initialize Razorpay: " + e.getMessage());
        }

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amount * 100); // convert to paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "rcpt_" + System.currentTimeMillis());
        orderRequest.put("notes", new JSONObject()
                .put("clerkId", clerkId)
                .put("plan", plan.toUpperCase())
                .put("credits", credits)
        );

        Order order = razorpay.orders.create(orderRequest);

        // Edge case: order creation failed
        if (order == null) {
            throw new RuntimeException("Failed to create Razorpay order");
        }

        // Save PENDING transaction
        paymentTransactionRepository.save(
                PaymentTransaction.builder()
                        .clerkId(clerkId)
                        .razorpayOrderId(order.get("id"))
                        .plan(plan.toUpperCase())
                        .amount(amount)
                        .currency("INR")
                        .creditsAdded(credits)
                        .status("PENDING")
                        .build()
        );

        return PaymentDTO.builder()
                .orderId(order.get("id"))
                .amount(amount)
                .currency("INR")
                .credits(credits)
                .plan(plan.toUpperCase())
                .keyId(razorpayKeyId)
                .build();
    }

    // Verify payment and add credits
    public PaymentDTO verifyPayment(String clerkId, PaymentDTO request) throws Exception {
        // Edge case: missing fields
        if (request.getRazorpayOrderId() == null ||
                request.getRazorpayPaymentId() == null ||
                request.getRazorpaySignature() == null ||
                request.getPlan() == null) {
            throw new RuntimeException("Missing payment verification details");
        }

        // Edge case: invalid plan
        if (!isValidPlan(request.getPlan())) {
            throw new RuntimeException("Invalid plan: " + request.getPlan());
        }

        // Edge case: duplicate payment
        PaymentTransaction existingTransaction = paymentTransactionRepository
                .findByClerkId(clerkId)
                .stream()
                .filter(t -> t.getRazorpayOrderId()
                        .equals(request.getRazorpayOrderId()))
                .findFirst()
                .orElse(null);

        if (existingTransaction != null &&
                "SUCCESS".equals(existingTransaction.getStatus())) {
            throw new RuntimeException("Payment already processed");
        }

        // Verify signature
        String generatedSignature = generateSignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId()
        );

        // Edge case: signature mismatch — possible fraud
        if (!generatedSignature.equals(request.getRazorpaySignature())) {
            if (existingTransaction != null) {
                existingTransaction.setStatus("FAILED");
                paymentTransactionRepository.save(existingTransaction);
            }
            throw new RuntimeException("Invalid payment signature. Payment verification failed.");
        }

        // Add credits to user
        int creditsToAdd = PLANS.get(request.getPlan().toUpperCase())[1];
        userCreditsService.addCredits(clerkId, creditsToAdd);

        // Update transaction to SUCCESS
        if (existingTransaction != null) {
            existingTransaction.setStatus("SUCCESS");
            existingTransaction.setRazorpayPaymentId(request.getRazorpayPaymentId());
            existingTransaction.setRazorpaySignature(request.getRazorpaySignature());
            paymentTransactionRepository.save(existingTransaction);
        }

        return PaymentDTO.builder()
                .success(true)
                .message("Payment verified! " + creditsToAdd + " credits added.")
                .creditsAdded(creditsToAdd)
                .paymentId(request.getRazorpayPaymentId())
                .build();
    }

    // Get receipt from Razorpay
    public Map<String, Object> getPaymentReceipt(String clerkId,
                                                 String paymentId) throws RazorpayException {
        // Edge case: paymentId null
        if (paymentId == null || paymentId.isEmpty()) {
            throw new RuntimeException("Payment ID is required");
        }

        // Edge case: Razorpay client creation fails
        RazorpayClient razorpay;
        try {
            razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
        } catch (RazorpayException e) {
            throw new RuntimeException("Failed to initialize Razorpay: " + e.getMessage());
        }

        // Fetch payment from Razorpay
        Payment payment = razorpay.payments.fetch(paymentId);

        // Edge case: payment not found
        if (payment == null) {
            throw new RuntimeException("Payment not found");
        }

        // Edge case: verify payment belongs to this user
        PaymentTransaction transaction = paymentTransactionRepository
                .findByClerkId(clerkId)
                .stream()
                .filter(t -> paymentId.equals(t.getRazorpayPaymentId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException(
                        "Payment not found or access denied"
                ));

        // Build receipt
        Map<String, Object> receipt = new HashMap<>();
        receipt.put("receiptNumber",  "RCPT_" + paymentId);
        receipt.put("paymentId",      payment.get("id"));
        receipt.put("orderId",        payment.get("order_id"));
        receipt.put("amount",         (int) payment.get("amount") / 100); // paise to rupees
        receipt.put("currency",       payment.get("currency"));
        receipt.put("status",         payment.get("status"));
        receipt.put("method",         payment.get("method")); // upi, card, netbanking
        receipt.put("email",          payment.get("email"));
        receipt.put("contact",        payment.get("contact"));
        receipt.put("plan",           transaction.getPlan());
        receipt.put("creditsAdded",   transaction.getCreditsAdded());
        receipt.put("createdAt",      transaction.getCreatedAt());

        return receipt;
    }

    // Helper — create plan map
    private Map<String, Object> createPlan(String id, String name,
                                           int price, int credits,
                                           String description) {
        Map<String, Object> plan = new HashMap<>();
        plan.put("id", id);
        plan.put("name", name);
        plan.put("price", price);
        plan.put("credits", credits);
        plan.put("description", description);
        return plan;
    }

    // Helper — generate HMAC SHA256 signature
    private String generateSignature(String orderId,
                                     String paymentId) throws Exception {
        String data = orderId + "|" + paymentId;
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        javax.crypto.spec.SecretKeySpec secretKey =
                new javax.crypto.spec.SecretKeySpec(
                        razorpayKeySecret.getBytes(), "HmacSHA256"
                );
        mac.init(secretKey);
        byte[] hash = mac.doFinal(data.getBytes());
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }
}