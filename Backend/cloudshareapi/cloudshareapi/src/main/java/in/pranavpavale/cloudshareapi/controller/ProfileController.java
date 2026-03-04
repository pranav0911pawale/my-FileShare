package in.pranavpavale.cloudshareapi.controller;

import in.pranavpavale.cloudshareapi.dto.ProfileDTO;
import in.pranavpavale.cloudshareapi.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/profile")  // FIX: was missing entirely
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @PostMapping("/register")
    public ResponseEntity<?> registerProfile(@RequestBody ProfileDTO profileDTO) {
        HttpStatus status = profileService.existsByClerkId(profileDTO.getClerkId())
                ? HttpStatus.OK
                : HttpStatus.CREATED;
        ProfileDTO savedProfile = profileService.createProfile(profileDTO);
        return ResponseEntity.status(status).body(savedProfile);
    }

    @DeleteMapping("/delete/{clerkId}")
    public ResponseEntity<?> deleteProfile(@PathVariable String clerkId) {
        profileService.deleteProfile(clerkId);
        return ResponseEntity.status(HttpStatus.OK).body("Profile deleted successfully");
    }
}


//package in.pranavpavale.cloudshareapi.controller;
//
//import in.pranavpavale.cloudshareapi.dto.ProfileDTO;
//import in.pranavpavale.cloudshareapi.service.ProfileService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequiredArgsConstructor
//public class ProfileController {
//
//    private final ProfileService profileService;
//
//
//    @PostMapping("/register")
//    public ResponseEntity<?> registerProfile(@RequestBody ProfileDTO profileDTO) {
//        HttpStatus status = profileService.existsByClerkId(profileDTO.getClerkId()) ? HttpStatus.OK :HttpStatus.CREATED;
//        ProfileDTO savedProfile = profileService.createProfile(profileDTO);
//        return ResponseEntity.status(status).body(savedProfile);
//    }
//
////    @DeleteMapping("/delete/{clerkId}")
////    public ResponseEntity<?> deleteProfile(@PathVariable String clerkId) {
////        profileService.deleteProfile(clerkId);
////        return ResponseEntity.status(HttpStatus.OK).body("Profile deleted successfully");
////    }
//
//}
//
