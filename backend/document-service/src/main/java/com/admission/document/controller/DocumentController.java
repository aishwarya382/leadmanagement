package com.admission.document.controller;

import com.admission.document.service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                    @RequestParam("leadId") Long leadId,
                                    @RequestParam("documentType") String documentType,
                                    Authentication auth) throws IOException {
        return ResponseEntity.ok(documentService.uploadDocument(file, leadId, documentType, auth.getName()));
    }

    @GetMapping("/lead/{leadId}")
    public ResponseEntity<?> getByLead(@PathVariable Long leadId) {
        return ResponseEntity.ok(documentService.getDocumentsByLead(leadId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) throws IOException {
        documentService.deleteDocument(id);
        return ResponseEntity.ok("Document deleted");
    }
}
