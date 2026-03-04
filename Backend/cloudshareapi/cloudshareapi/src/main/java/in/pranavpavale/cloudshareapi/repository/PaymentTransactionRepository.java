package in.pranavpavale.cloudshareapi.repository;

import in.pranavpavale.cloudshareapi.documents.PaymentTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentTransactionRepository
        extends MongoRepository<PaymentTransaction, String> {

    // Get all transactions for a user
    List<PaymentTransaction> findByClerkId(String clerkId);

    // Get all successful transactions for a user
    List<PaymentTransaction> findByClerkIdAndStatus(String clerkId, String status);

    // Check if order already processed — prevent duplicate credit addition
    boolean existsByRazorpayOrderId(String razorpayOrderId);
}