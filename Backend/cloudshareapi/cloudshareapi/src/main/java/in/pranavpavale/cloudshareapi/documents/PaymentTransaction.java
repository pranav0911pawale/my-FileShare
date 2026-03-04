package in.pranavpavale.cloudshareapi.documents;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "payment_transactions")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PaymentTransaction {

    @Id
    private String id;

    @Indexed
    private String clerkId;         // who made the payment

    private String razorpayOrderId;    // from Razorpay
    private String razorpayPaymentId;  // from Razorpay
    private String razorpaySignature;  // from Razorpay

    private String plan;               // BASIC, PRO, PREMIUM
    private Integer amount;            // amount paid in rupees
    private String currency;           // INR
    private Integer creditsAdded;      // credits added to user

    private String status;             // SUCCESS, FAILED, PENDING

    @CreatedDate
    private Instant createdAt;         // auto set by MongoDB auditing
}