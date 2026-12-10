package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.review.ReviewDto;
import com.healthsphere.backend.dto.review.ReviewRequest;
import com.healthsphere.backend.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<ReviewDto>> submitReview(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ReviewRequest request) {
        ReviewDto review = reviewService.submitReview(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.ok("Review submitted successfully", review));
    }

    @GetMapping("/doctor/{id}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getDoctorReviews(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getDoctorReviews(id)));
    }

    @GetMapping("/hospital/{id}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getHospitalReviews(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getHospitalReviews(id)));
    }
}
