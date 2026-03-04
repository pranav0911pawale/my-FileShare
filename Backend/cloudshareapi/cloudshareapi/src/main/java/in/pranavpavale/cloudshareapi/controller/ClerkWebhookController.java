package in.pranavpavale.cloudshareapi.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.pranavpavale.cloudshareapi.dto.ProfileDTO;
import in.pranavpavale.cloudshareapi.service.ProfileService;
import in.pranavpavale.cloudshareapi.service.UserCreditsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
// FIX: was "/api/v1.0/webhooks" which doubled the context-path → actual URL was /api/v1.0/api/v1.0/webhooks/clerk
@RequestMapping("/webhooks")
@RequiredArgsConstructor
public class ClerkWebhookController {

    @Value("${clerk.webhook.secret}")
    private String webhookSecret;

    private final ProfileService profileService;
    private final UserCreditsService userCreditsService;

    @PostMapping("/clerk")
    public ResponseEntity<?> handleClerkWebhook(
            @RequestHeader("svix-id") String svixId,
            @RequestHeader("svix-timestamp") String svixTimestamp,
            @RequestHeader("svix-signature") String svixSignature,
            @RequestBody String payload) {

        try {
            boolean isValid = verifyWebhookSignature(svixId, svixTimestamp, svixSignature, payload);
            if (!isValid) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Webhook signature");
            }

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(payload);
            String eventType = rootNode.path("type").asText();

            switch (eventType) {
                case "user.created"  -> handleUserCreated(rootNode.path("data"));
                case "user.updated"  -> handleUserUpdated(rootNode.path("data"));
                case "user.deleted"  -> handleUserDeleted(rootNode.path("data"));
                default -> System.out.println("Unhandled event: " + eventType);
            }
            return ResponseEntity.ok().build();

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok().build();
        }
    }

    private void handleUserCreated(JsonNode data) {
        String clerkId = data.path("id").asText();
        String email = extractEmail(data);
        String firstName = data.path("first_name").asText("");
        String lastName = data.path("last_name").asText("");
        String photoUrl = data.path("image_url").asText("");

        ProfileDTO newProfile = ProfileDTO.builder()
                .clerkId(clerkId)
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .photoUrl(photoUrl)
                .build();

        if (!profileService.existsByClerkId(clerkId)) {
            profileService.createProfile(newProfile);
            userCreditsService.createInitialCredits(clerkId);
        }
    }

    private void handleUserUpdated(JsonNode data) {
        String clerkId = data.path("id").asText();
        String email = extractEmail(data);
        String firstName = data.path("first_name").asText("");
        String lastName = data.path("last_name").asText("");
        String photoUrl = data.path("image_url").asText("");

        ProfileDTO updatedProfile = ProfileDTO.builder()
                .clerkId(clerkId)
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .photoUrl(photoUrl)
                .build();

        ProfileDTO result = profileService.updateProfile(updatedProfile);

        if (result == null) {
            handleUserCreated(data);
        }
    }

    private void handleUserDeleted(JsonNode data) {
        System.out.println("Full deleted payload: " + data.toPrettyString());
        String clerkId = data.path("id").asText();
        boolean deleted = data.path("deleted").asBoolean(false);

        if (deleted && !clerkId.isEmpty()) {
            try {
                profileService.deleteProfile(clerkId);
                System.out.println("User deleted: " + clerkId);
            } catch (RuntimeException e) {
                System.err.println("Could not delete profile: " + e.getMessage());
            }
        }
    }

    private String extractEmail(JsonNode data) {
        JsonNode emailAddresses = data.path("email_addresses");
        if (emailAddresses.isArray() && emailAddresses.size() > 0) {
            return emailAddresses.get(0).path("email_address").asText("");
        }
        return "";
    }

    private boolean verifyWebhookSignature(String svixId, String svixTimestamp,
                                           String svixSignature, String payload) {
        // TODO: implement real Svix signature verification using webhookSecret
        return true;
    }
}


//package in.pranavpavale.cloudshareapi.controller;
//
//import in.pranavpavale.cloudshareapi.dto.ProfileDTO;
//import in.pranavpavale.cloudshareapi.service.ProfileService;
//import in.pranavpavale.cloudshareapi.service.UserCreditsService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//
//
//@RestController
//@RequestMapping("/webhooks")
//@RequiredArgsConstructor
//public class ClerkWebhookController
//{
//
//     @Value("${clerk.webhook.secret}")
//     private String webhookSecret;
//
//     private final ProfileService profileService;
//     private final UserCreditsService userCreditsService;
//
//     @PostMapping("/clerk")
//     public ResponseEntity<?> handleClerkWebhook(@RequestBody String payload) {
//
//         System.out.println("=== WEBHOOK HIT ===");
//         System.out.println(payload);
//
//         return ResponseEntity.ok("received");
//     }
//
//
////     public ResponseEntity<?> handleClerkWebhook(@RequestHeader("svix-id") String svixId,
////                                                 @RequestHeader("svix-timestamp") String svixTimestamp,
////                                                 @RequestHeader("svix-signature") String svixSignature,
////                                                 @RequestBody String payload) {
////
////         try {
////
////             boolean isValid = verifyWebhookSignature(svixId, svixTimestamp, svixSignature, payload);
////             if (!isValid) {
////                 return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Webhook signature");
////             }
////             ObjectMapper mapper = new ObjectMapper();
////             JsonNode rootnode = mapper.readTree(payload);
////
////             String eventType = rootnode.path("type").asText();
////
////             switch (eventType) {
////                 case "user.created":
////                     handleUserCreated(rootnode.path("data"));
////                     break;
////                 case "user.updated":
////                     handleUserUpdated(rootnode.path("data"));
////                     break;
////                 case "user.deleted":
////                     handleUserDeleted(rootnode.path("data"));
////                     break;
////
////                 default: System.out.println("Unhandled event: " + eventType); break;
////             }
////             return ResponseEntity.ok().build();
////         } catch (Exception e) {
////             e.printStackTrace();
////             return ResponseEntity.ok().build();
////         }
////
////     }
//
//    private void handleUserCreated(JsonNode data) {
//       String clerkId =  data.path("id").asText();
//       String email = "";
//       JsonNode emailAddresses = data.path("email_addresses");
//       if(emailAddresses.isArray() && emailAddresses.size()>0){
//             email = emailAddresses.get(0).path("email_address").asText();
//       }
//
//       String firstName = data.path("first_name").asText("");
//       String lastName = data.path("last_name").asText("");
//       String photoUrl = data.path("image_url").asText("");
//
//        ProfileDTO newProfile = ProfileDTO.builder()
//                .clerkId(clerkId)
//                .email(email)
//                .firstName(firstName)
//                .lastName(lastName)
//                .photoUrl(photoUrl)
//                .build();
//
//       if(!profileService.existsByClerkId(clerkId)) {
//           profileService.createProfile(newProfile);
//           userCreditsService.createInitialCredits(clerkId);
//       }
//
//    }
//
//    private void handleUserUpdated(JsonNode data) {
//        String clerkId = data.path("id").asText();
//        String email = "";
//        JsonNode emailAddresses = data.path("email_addresses");
//        if (emailAddresses.isArray() && emailAddresses.size() > 0) {
//            email = emailAddresses.get(0).path("email_address").asText();
//        }
//
//        String firstName = data.path("first_name").asText("");
//        String lastName = data.path("last_name").asText("");
//        String photoUrl = data.path("image_url").asText("");
//
//        ProfileDTO updatedProfile = ProfileDTO.builder()
//                .clerkId(clerkId)
//                .email(email)
//                .firstName(firstName)
//                .lastName(lastName)
//                .photoUrl(photoUrl)
//                .build();
//
//       updatedProfile = profileService.updateProfile(updatedProfile);
//
//       if(updatedProfile == null){
//           handleUserCreated(data);
//       }
//    }
//
//    private void handleUserDeleted(JsonNode data) {
//        System.out.println("Full deleted payload: " + data.toPrettyString());
//
//        String clerkId = data.path("id").asText();
//        boolean deleted = data.path("deleted").asBoolean(false);
//
//        System.out.println("ClerkId: " + clerkId);
//        System.out.println("Deleted flag: " + deleted);
//
////        if (clerkId.isEmpty()) {
////            System.err.println("User deleted event missing clerkId");
////            return;
////        }
//
//        if (deleted) {
//            profileService.deleteProfile(clerkId);
//            System.out.println("User deleted: " + clerkId);
//        }
//
//     }
//
//
//    private boolean verifyWebhookSignature(String svixId, String svixTimestamp, String svixSignature, String payload) {
//     return true;
//    }
//
//
//}
//
//
//
