package com.admission.document.repository;

import com.admission.document.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByLeadId(Long leadId);
}
