CREATE TABLE IF NOT EXISTS leads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    course VARCHAR(255),
    source VARCHAR(255),
    status VARCHAR(50),
    category VARCHAR(50),
    assigned_to VARCHAR(255),
    notes VARCHAR(255),
    follow_up_date DATETIME(6),
    created_at DATETIME(6),
    updated_at DATETIME(6)
);

CREATE TABLE IF NOT EXISTS follow_ups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lead_id BIGINT NOT NULL,
    remarks VARCHAR(255),
    conducted_by VARCHAR(255),
    status_after_follow_up VARCHAR(50),
    follow_up_date DATETIME(6)
);
