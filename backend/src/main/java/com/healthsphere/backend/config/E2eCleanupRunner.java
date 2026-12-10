package com.healthsphere.backend.config;

import com.healthsphere.backend.entity.AppointmentEntity;
import com.healthsphere.backend.entity.MedicalTourismRequestEntity;
import com.healthsphere.backend.entity.NotificationEntity;
import com.healthsphere.backend.entity.PaymentEntity;
import com.healthsphere.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;

/**
 * Safely deletes ONLY records created by the automated E2E verification suite (prefixed with "E2E ").
 * Activated exclusively when {@code healthsphere.e2e-cleanup.enabled=true}.
 */
@Component
@Profile("!test")
@ConditionalOnProperty(name = "healthsphere.e2e-cleanup.enabled", havingValue = "true")
public class E2eCleanupRunner implements CommandLineRunner {

    private final MedicalTourismRequestRepository tourismRepository;
    private final MedicalTourismHistoryRepository historyRepository;
    private final MedicalTourismMessageRepository messageRepository;
    private final MedicalTourismAttachmentRepository attachmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationRepository notificationRepository;
    private final TransactionTemplate transactionTemplate;
    private final ApplicationContext applicationContext;

    public E2eCleanupRunner(
            MedicalTourismRequestRepository tourismRepository,
            MedicalTourismHistoryRepository historyRepository,
            MedicalTourismMessageRepository messageRepository,
            MedicalTourismAttachmentRepository attachmentRepository,
            AppointmentRepository appointmentRepository,
            PaymentRepository paymentRepository,
            MedicalRecordRepository medicalRecordRepository,
            PrescriptionRepository prescriptionRepository,
            ReviewRepository reviewRepository,
            NotificationRepository notificationRepository,
            PlatformTransactionManager transactionManager,
            ApplicationContext applicationContext) {
        this.tourismRepository = tourismRepository;
        this.historyRepository = historyRepository;
        this.messageRepository = messageRepository;
        this.attachmentRepository = attachmentRepository;
        this.appointmentRepository = appointmentRepository;
        this.paymentRepository = paymentRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.reviewRepository = reviewRepository;
        this.notificationRepository = notificationRepository;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.applicationContext = applicationContext;
    }

    @Override
    public void run(String... args) {
        transactionTemplate.executeWithoutResult(status -> {
            List<MedicalTourismRequestEntity> e2eTourism = tourismRepository.findAll().stream()
                    .filter(r -> r.getTreatmentName() != null && r.getTreatmentName().startsWith("E2E "))
                    .toList();

            for (MedicalTourismRequestEntity req : e2eTourism) {
                Long id = req.getId();
                historyRepository.deleteAll(historyRepository.findByRequestIdOrderByCreatedAtAsc(id));
                messageRepository.deleteAll(messageRepository.findByRequestIdOrderByCreatedAtAsc(id));
                attachmentRepository.deleteAll(attachmentRepository.findByRequestIdOrderByCreatedAtDesc(id));
                List<NotificationEntity> relNotifs = notificationRepository.findAll().stream()
                        .filter(n -> n.getDescription() != null && (n.getDescription().contains("E2E ") || n.getDescription().contains("#" + id)))
                        .toList();
                notificationRepository.deleteAll(relNotifs);
                tourismRepository.delete(req);
            }

            List<AppointmentEntity> e2eAppts = appointmentRepository.findAll().stream()
                    .filter(a -> a.getReason() != null && a.getReason().startsWith("E2E "))
                    .toList();

            for (AppointmentEntity appt : e2eAppts) {
                Long id = appt.getId();
                List<PaymentEntity> pays = paymentRepository.findAll().stream()
                        .filter(p -> p.getAppointment() != null && id.equals(p.getAppointment().getId()))
                        .toList();
                paymentRepository.deleteAll(pays);
                medicalRecordRepository.findAll().stream()
                        .filter(r -> r.getAppointment() != null && id.equals(r.getAppointment().getId()))
                        .forEach(medicalRecordRepository::delete);
                prescriptionRepository.findAll().stream()
                        .filter(p -> p.getAppointment() != null && id.equals(p.getAppointment().getId()))
                        .forEach(prescriptionRepository::delete);
                reviewRepository.findAll().stream()
                        .filter(rv -> rv.getAppointment() != null && id.equals(rv.getAppointment().getId()))
                        .forEach(reviewRepository::delete);
                List<NotificationEntity> relNotifs = notificationRepository.findAll().stream()
                        .filter(n -> n.getDescription() != null && n.getDescription().contains("#" + id))
                        .toList();
                notificationRepository.deleteAll(relNotifs);
                appointmentRepository.delete(appt);
            }

            System.out.println("[E2eCleanupRunner] Cleaned tourism=" + e2eTourism.size() + ", appointments=" + e2eAppts.size());
        });

        int code = SpringApplication.exit(applicationContext, () -> 0);
        System.exit(code);
    }
}
