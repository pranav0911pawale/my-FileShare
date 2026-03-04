package in.pranavpavale.cloudshareapi.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PaymentDTO {

    // Request fields — sent from frontend
    private String plan;                // BASIC, PRO, PREMIUM
    private String razorpayOrderId;     // from create-order response
    private String razorpayPaymentId;   // from Razorpay popup success
    private String razorpaySignature;   // from Razorpay popup success

    // Response fields — sent to frontend
    private String orderId;
    private Integer amount;
    private String currency;
    private Integer credits;
    private String keyId;
    private Boolean success;
    private String message;
    private Integer creditsAdded;
    private String paymentId;
}