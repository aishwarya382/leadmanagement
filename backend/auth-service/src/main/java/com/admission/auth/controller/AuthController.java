package com.admission.auth.controller;

import com.admission.auth.dto.AuthDto.*;
import com.admission.auth.model.User;
import com.admission.auth.service.AuthService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final String internalSecret;

    public AuthController(AuthService authService,
                          @Value("${internal.service.secret:dev_internal_secret_change_me}") String internalSecret) {
        this.authService = authService;
        this.internalSecret = internalSecret;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<String> toggleUser(@PathVariable Long id) {
        authService.toggleUserStatus(id);
        return ResponseEntity.ok("User status updated");
    }

    @GetMapping("/internal/counsellors")
    public ResponseEntity<?> getCounsellors(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret) {
        if (!internalSecret.equals(secret)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Forbidden"));
        }
        List<String> counsellors = authService.getAllUsers().stream()
                .filter(u -> u.getRole() == User.Role.COUNSELLOR)
                .map(User::getEmail)
                .toList();
        return ResponseEntity.ok(counsellors);
    }
}
