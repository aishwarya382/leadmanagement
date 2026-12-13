CREATE TABLE IF NOT EXISTS documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lead_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    public_id VARCHAR(255),
    document_type VARCHAR(255),
    uploaded_by VARCHAR(255),
    uploaded_at DATETIME(6)
);
