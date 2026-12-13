package com.admission.document.service;

import com.admission.document.model.Document;
import com.admission.document.repository.DocumentRepository;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final Cloudinary cloudinary;

    public DocumentService(DocumentRepository documentRepository, Cloudinary cloudinary) {
        this.documentRepository = documentRepository;
        this.cloudinary = cloudinary;
    }

    public Document uploadDocument(MultipartFile file, Long leadId, String documentType, String uploadedBy) throws IOException {
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("folder", "admission_crm/lead_" + leadId));

        Document doc = new Document();
        doc.setLeadId(leadId);
        doc.setFileName(file.getOriginalFilename());
        doc.setFileUrl((String) uploadResult.get("secure_url"));
        doc.setPublicId((String) uploadResult.get("public_id"));
        doc.setDocumentType(documentType);
        doc.setUploadedBy(uploadedBy);
        return documentRepository.save(doc);
    }

    public List<Document> getDocumentsByLead(Long leadId) {
        return documentRepository.findByLeadId(leadId);
    }

    public void deleteDocument(Long docId) throws IOException {
        Document doc = documentRepository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        cloudinary.uploader().destroy(doc.getPublicId(), ObjectUtils.emptyMap());
        documentRepository.delete(doc);
    }
}
