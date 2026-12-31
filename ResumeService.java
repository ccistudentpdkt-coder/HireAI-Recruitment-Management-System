package AI_recruitment_system.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import AI_recruitment_system.entity.Resume;
import AI_recruitment_system.repo.ResumeRepository;
import config.FileStorageConfig;

@Service
public class ResumeService {
	private final ResumeRepository repository;
    private final FileStorageConfig storageConfig;

    public ResumeService(
            ResumeRepository repository,
            FileStorageConfig storageConfig) {

        this.repository = repository;
        this.storageConfig = storageConfig;
    }

    // Upload Resume
    public Resume uploadResume(
            Long candidateId,
            MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a resume file");
        }

        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new RuntimeException("Only PDF files are allowed");
        }

        if (!file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            throw new RuntimeException("Invalid PDF file");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException("File size must be below 5 MB");
        }

        Path uploadPath = storageConfig.getUploadPath();

        Files.createDirectories(uploadPath);

        String originalName = Path.of(
                file.getOriginalFilename()
        ).getFileName().toString();

        String storedName = UUID.randomUUID() + ".pdf";

        Path targetPath = uploadPath.resolve(storedName);

        Files.copy(file.getInputStream(), targetPath);

        Resume resume = new Resume();

        resume.setCandidateId(candidateId);
        resume.setFileName(originalName);
        resume.setFilePath(targetPath.toString());
        resume.setFileType("application/pdf");

        return repository.save(resume);
    }

    // Get All Resumes
    public List<Resume> getAllResumes() {

        return repository.findAll();
    }

    // Get Resume By ID
    public Resume getResumeById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));
    }

    // Get Resume By Candidate ID
    public List<Resume> getResumeByCandidateId(Long candidateId) {

        return repository.findByCandidateId(candidateId);
    }

    // Delete Resume
    public String deleteResume(Long id) throws IOException {

        Resume resume = getResumeById(id);

        Files.deleteIfExists(Path.of(resume.getFilePath()));

        repository.delete(resume);

        return "Resume deleted successfully";
    }
}

