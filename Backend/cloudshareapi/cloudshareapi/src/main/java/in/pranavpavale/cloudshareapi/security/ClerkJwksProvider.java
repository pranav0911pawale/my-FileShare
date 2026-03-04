package in.pranavpavale.cloudshareapi.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.math.BigInteger;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Component
public class ClerkJwksProvider {

    @Value("${clerk.jwks-url}")
    private String jwksUrl;

    private final Map<String, PublicKey> keyCache = new HashMap<>();
    private long lastFetchTime = 0;
    private static final long CACHE_TTL = 3600000; // 1 hour

    public PublicKey getPublickey(String kid) throws Exception {
        if (keyCache.containsKey(kid) && System.currentTimeMillis() - lastFetchTime < CACHE_TTL) {
            return keyCache.get(kid);
        }
        refreshKeys();
        return keyCache.get(kid);
    }

    private void refreshKeys() {
        if (jwksUrl == null || jwksUrl.isEmpty()) {
            throw new IllegalStateException("clerk.jwks-url property not set");
        }
        try {
            URL url = new URI(jwksUrl).toURL();
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(5000);

            try (InputStream inputStream = connection.getInputStream()) {
                JsonNode jwks = new ObjectMapper().readTree(inputStream);
                JsonNode keys = jwks.get("keys");

                keyCache.clear();
                for (JsonNode keyNode : keys) {
                    String kid = keyNode.get("kid").textValue();
                    String kty = keyNode.get("kty").textValue();
                    String alg = keyNode.get("alg").textValue();

                    if ("RSA".equals(kty) && "RS256".equals(alg)) {
                        String n = keyNode.get("n").textValue();
                        String e = keyNode.get("e").textValue();
                        keyCache.put(kid, createPublicKey(n, e));
                    }
                }
                lastFetchTime = System.currentTimeMillis();
            }
        } catch (Exception ex) {
            throw new RuntimeException("Failed to fetch JWKS from URL: " + jwksUrl, ex);
        }
    }

    private PublicKey createPublicKey(String n, String e) throws Exception {
        byte[] modulusBytes = Base64.getUrlDecoder().decode(n);
        byte[] exponentBytes = Base64.getUrlDecoder().decode(e);
        BigInteger modulusBigInt = new BigInteger(1, modulusBytes);
        BigInteger exponentBigInt = new BigInteger(1, exponentBytes);

        RSAPublicKeySpec spec = new RSAPublicKeySpec(modulusBigInt, exponentBigInt);
        KeyFactory factory = KeyFactory.getInstance("RSA");
        return factory.generatePublic(spec);
    }
}



//package in.pranavpavale.cloudshareapi.security;
//
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.stereotype.Component;
//import com.fasterxml.jackson.databind.JsonNode;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import java.math.BigInteger;
//import java.net.URL;
//import java.security.KeyFactory;
//import java.security.PublicKey;
//import java.security.spec.RSAPublicKeySpec;
//import java.util.Base64;
//import java.util.HashMap;
//import java.util.Map;
//
//@Component
//public class ClerkJwksProvider {
//
//    @Value("${clerk.jwks-url}")
//    private String jwksUrl;
//
//    private final Map<String, PublicKey> keyCache = new HashMap<>();
//    private long lastFetchTime = 0;
//    private static final long CACHE_TTl = 3600000;
//
//    public PublicKey getPublickey(String kid) throws Exception {
//        if (keyCache.containsKey(kid) && System.currentTimeMillis() - lastFetchTime < CACHE_TTl) {
//            return keyCache.get(kid);
//        }
//        refreshKeys();
//        return keyCache.get(kid);
//    }
//
//    private void refreshKeys() throws Exception {
//        ObjectMapper mapper = new ObjectMapper();
//        JsonNode jwks = mapper.readTree(new URL(jwksUrl));
//
//        JsonNode keys = jwks.get("keys");
//        for (JsonNode keyNode : keys) {
//            String kid = keyNode.get("kid").asText();
//            String kty = keyNode.get("kty").asText();
//            String alg = keyNode.get("alg").asText();
//
//            if ("RSA".equals(kty) && "RS256".equals(alg)) {
//                String n = keyNode.get("n").asText();
//                String e = keyNode.get("e").asText();
//
//                PublicKey publicKey = createPublicKey(n, e);
//                keyCache.put(kid, publicKey);
//            }
//        }
//
//        lastFetchTime = System.currentTimeMillis();
//    }
//
//    private PublicKey createPublicKey(String modulus, String exponent) throws Exception {
//        byte[] modulusBytes = Base64.getUrlDecoder().decode(modulus);
//        byte[] exponentBytes = Base64.getUrlDecoder().decode(exponent);
//        BigInteger modulusBigInt = new BigInteger(1, modulusBytes);
//        BigInteger exponentBigInt = new BigInteger(1, exponentBytes);
//
//        RSAPublicKeySpec spec = new RSAPublicKeySpec(modulusBigInt, exponentBigInt);
//        KeyFactory factory = KeyFactory.getInstance("RSA");
//        return factory.generatePublic(spec);
//    }
//
//}