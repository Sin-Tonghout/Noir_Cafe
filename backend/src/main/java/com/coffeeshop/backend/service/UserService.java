package com.coffeeshop.backend.service;

import com.coffeeshop.backend.dto.UpdateProfileRequest;
import com.coffeeshop.backend.dto.UserResponse;
import com.coffeeshop.backend.entity.Role;
import com.coffeeshop.backend.entity.User;
import com.coffeeshop.backend.exception.ResourceNotFoundException;
import com.coffeeshop.backend.exception.UnauthorizedException;
import com.coffeeshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(this::toUserResponse)
                .toList();
    }

    public List<UserResponse> getAllCustomers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .filter(user -> user.getRole() == Role.CUSTOMER)
                .map(this::toUserResponse)
                .toList();
    }

    public UserResponse getUserById(Long id, String requesterEmail) {
        User requester = findByEmailOrThrow(requesterEmail);
        verifyAdminOrOwner(requester, id);

        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return toUserResponse(target);
    }

    @Transactional
    public UserResponse updateCurrentUserProfile(String requesterEmail, UpdateProfileRequest request) {
        User currentUser = findByEmailOrThrow(requesterEmail);
        applyProfileUpdates(currentUser, request);
        return toUserResponse(userRepository.save(currentUser));
    }

    @Transactional
    public UserResponse updateUserProfile(Long id, String requesterEmail, UpdateProfileRequest request) {
        User requester = findByEmailOrThrow(requesterEmail);
        verifyAdminOrOwner(requester, id);

        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        applyProfileUpdates(target, request);
        return toUserResponse(userRepository.save(target));
    }

    private User findByEmailOrThrow(String email) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));
    }

    private void verifyAdminOrOwner(User requester, Long targetUserId) {
        boolean isAdmin = requester.getRole() == Role.ADMIN;
        boolean isOwner = requester.getId().equals(targetUserId);
        if (!isAdmin && !isOwner) {
            throw new AccessDeniedException("You do not have permission to access this user profile");
        }
    }

    private void applyProfileUpdates(User user, UpdateProfileRequest request) {
        user.setFullName(request.getFullName().trim());
        user.setPhone(normalizeOptional(request.getPhone()));
    }

    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }
}