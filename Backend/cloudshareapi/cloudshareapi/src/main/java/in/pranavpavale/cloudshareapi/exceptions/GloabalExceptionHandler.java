package in.pranavpavale.cloudshareapi.exceptions;

import org.springframework.dao.DuplicateKeyException; // FIX: was snakeyaml's version
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GloabalExceptionHandler {

    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<?> handleDuplicateEmailException(DuplicateKeyException ex) {
        Map<String, Object> data = new HashMap<>();
        data.put("status", HttpStatus.CONFLICT.value());
        data.put("message", "Email or clerkId already exists");
        return ResponseEntity.status(HttpStatus.CONFLICT).body(data);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<?> handleRuntimeException(RuntimeException ex) {
        Map<String, Object> data = new HashMap<>();
        data.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        data.put("message", ex.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(data);
    }
}



//package in.pranavpavale.cloudshareapi.exceptions;
//
//
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.ExceptionHandler;
//import org.springframework.web.bind.annotation.RestControllerAdvice;
//import org.yaml.snakeyaml.constructor.DuplicateKeyException;
//
//import java.util.HashMap;
//import java.util.Map;
//
//
//@RestControllerAdvice
//public class GloabalExceptionHandler {
//
//    @ExceptionHandler(DuplicateKeyException.class)
//    public ResponseEntity<?> handleDuplicateEmailException(DuplicateKeyException ex){
//        Map<String, Object> data = new HashMap<>();
//        data.put("status" , HttpStatus.CONFLICT);
//        data.put("message",ex.getMessage());
//
//        return ResponseEntity.status(HttpStatus.CONFLICT).body(data);
//    }
//
//    @ExceptionHandler(RuntimeException.class)
//    public ResponseEntity<?> handleRuntimeException(RuntimeException ex) {
//        Map<String, Object> data = new HashMap<>();
//        data.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
//        data.put("message", ex.getMessage());
//        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(data);
//    }
//}
