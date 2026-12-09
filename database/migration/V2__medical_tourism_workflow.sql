-- Health-Sphere Migration V2: Role-Based Medical Tourism Workflow (MySQL 8.0 compatible)

DELIMITER $$

DROP PROCEDURE IF EXISTS hs_migrate_tourism_v2$$
CREATE PROCEDURE hs_migrate_tourism_v2()
BEGIN
    ALTER TABLE medical_tourism_requests MODIFY COLUMN hospital_id BIGINT NULL;

    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'assigned_doctor_id') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN assigned_doctor_id BIGINT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'medical_condition') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN medical_condition TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'origin_country') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN origin_country VARCHAR(100) NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'expected_arrival_date') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN expected_arrival_date DATE NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'requires_hospital_approval') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN requires_hospital_approval BOOLEAN NOT NULL DEFAULT TRUE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'requires_doctor_approval') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN requires_doctor_approval BOOLEAN NOT NULL DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'hospital_decision') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN hospital_decision VARCHAR(30) NOT NULL DEFAULT 'PENDING';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'doctor_decision') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN doctor_decision VARCHAR(30) NOT NULL DEFAULT 'NOT_REQUIRED';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'hospital_rejection_reason') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN hospital_rejection_reason TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'doctor_decline_reason') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN doctor_decline_reason TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'additional_info_request') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN additional_info_request TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'patient_info_response') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN patient_info_response TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'preliminary_consultation_info') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN preliminary_consultation_info TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'internal_hospital_notes') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN internal_hospital_notes TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'doctor_notes') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN doctor_notes TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'proposed_consultation_date') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN proposed_consultation_date DATE NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'proposed_consultation_time') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN proposed_consultation_time VARCHAR(30) NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'doctor_availability_notes') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN doctor_availability_notes TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'coordination_notes') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN coordination_notes TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'medical_tourism_requests' AND COLUMN_NAME = 'cancelled_reason') THEN
        ALTER TABLE medical_tourism_requests ADD COLUMN cancelled_reason TEXT NULL;
    END IF;
END$$

DELIMITER ;

CALL hs_migrate_tourism_v2();
DROP PROCEDURE IF EXISTS hs_migrate_tourism_v2;

CREATE TABLE IF NOT EXISTS medical_tourism_request_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    actor_user_id BIGINT,
    actor_role VARCHAR(30) NOT NULL,
    actor_name VARCHAR(120),
    action VARCHAR(60) NOT NULL,
    from_status VARCHAR(40),
    to_status VARCHAR(40),
    note TEXT,
    patient_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_hist_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_hist_user FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_hist_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_tourism_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    uploaded_by_user_id BIGINT,
    uploaded_by_role VARCHAR(30) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_type VARCHAR(100),
    file_size_bytes BIGINT DEFAULT 0,
    file_data LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_att_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_att_user FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_att_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_tourism_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    sender_user_id BIGINT,
    sender_role VARCHAR(30) NOT NULL,
    sender_name VARCHAR(120),
    message_type VARCHAR(40) NOT NULL DEFAULT 'COORDINATION',
    message TEXT NOT NULL,
    patient_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_msg_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_msg_user FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_msg_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
