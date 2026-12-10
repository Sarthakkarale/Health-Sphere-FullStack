package com.healthsphere.backend.service;

import com.healthsphere.backend.entity.NotificationEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.NotificationRepository;
import com.healthsphere.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public List<NotificationEntity> getUserNotifications(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public long getUnreadCount(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return notificationRepository.countByUserIdAndIsReadFalse(user.getId());
    }

    @Transactional
    public void markAsRead(Long notificationId, String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        NotificationEntity notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (notif.getUser() == null || !notif.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to modify this notification.");
        }

        notif.setIsRead(true);
        notificationRepository.save(notif);
    }

    @Transactional
    public void markAllAsRead(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        List<NotificationEntity> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        for (NotificationEntity n : list) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(list);
    }
}
