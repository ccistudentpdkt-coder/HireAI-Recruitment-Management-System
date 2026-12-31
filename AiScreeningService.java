package AI_recruitment_system.service;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import AI_recruitment_system.entity.AiScreeningResult;
import AI_recruitment_system.entity.Job;
import AI_recruitment_system.entity.Resume;
import AI_recruitment_system.repo.AiScreeningRepository;
import AI_recruitment_system.repo.JobRepository;
import AI_recruitment_system.repo.ResumeRepository;

@Service
public class AiScreeningService {
	private final AiScreeningRepository aiRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;

    public AiScreeningService(
            AiScreeningRepository aiRepository,
            ResumeRepository resumeRepository,
            JobRepository jobRepository) {

        this.aiRepository = aiRepository;
        this.resumeRepository = resumeRepository;
        this.jobRepository = jobRepository;
    }

    // Extract Text From PDF
    public String extractResumeText(String filePath)
            throws IOException {

        File file = new File(filePath);

        if (!file.exists() || !file.isFile()) {
            throw new RuntimeException("Resume file not found");
        }

        try (PDDocument document = Loader.loadPDF(file)) {

            PDFTextStripper stripper = new PDFTextStripper();

            String text = stripper.getText(document);

            if (text == null || text.isBlank()) {
                throw new RuntimeException(
                    "No readable text found in resume. Scanned PDF may require OCR."
                );
            }

            return text.toLowerCase(Locale.ROOT);
        }
    }

    // AI Resume Screening
    public AiScreeningResult screenResume(
            Long resumeId,
            Long jobId) throws IOException {

        // Get Resume
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() ->
                    new RuntimeException("Resume not found"));

        // Get Job
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                    new RuntimeException("Job not found"));

        // Extract Resume Text
        String resumeText = extractResumeText(
                resume.getFilePath()
        );

        // Get Required Skills
        String requiredSkills = job.getSkillsRequired();

        if (requiredSkills == null || requiredSkills.isBlank()) {
            throw new RuntimeException(
                "Job required skills are not available"
            );
        }

        // Convert Skills Into List
        List<String> skills = Arrays.stream(
                requiredSkills.split("[,;|]")
        )
        .map(String::trim)
        .filter(skill -> !skill.isEmpty())
        .map(skill -> skill.toLowerCase(Locale.ROOT))
        .distinct()
        .collect(Collectors.toList());

        if (skills.isEmpty()) {
            throw new RuntimeException("No valid skills found");
        }

        // Matched Skills
        List<String> matched = new ArrayList<>();

        // Missing Skills
        List<String> missing = new ArrayList<>();

        for (String skill : skills) {

            String regex = "(?<![a-z0-9])"
                    + java.util.regex.Pattern.quote(skill)
                    + "(?![a-z0-9])";

            if (java.util.regex.Pattern
                    .compile(regex)
                    .matcher(resumeText)
                    .find()) {

                matched.add(skill);

            } else {

                missing.add(skill);
            }
        }

        // Calculate Percentage
        double percentage =
                (matched.size() * 100.0) / skills.size();

        percentage = Math.round(percentage * 100.0) / 100.0;

        // Screening Status
        String status;

        if (percentage >= 70) {

            status = "SHORTLISTED";

        } else if (percentage >= 40) {

            status = "UNDER_REVIEW";

        } else {

            status = "NOT_MATCHED";
        }

        // Save Result
        AiScreeningResult result = new AiScreeningResult();

        result.setCandidateId(resume.getCandidateId());

        result.setResumeId(resumeId);

        result.setJobId(jobId);

        result.setMatchedSkills(
                String.join(", ", matched)
        );

        result.setMissingSkills(
                String.join(", ", missing)
        );

        result.setMatchPercentage(percentage);

        result.setScreeningStatus(status);

        return aiRepository.save(result);
    }

    // Get All Screening Results
    public List<AiScreeningResult> getAllResults() {

        return aiRepository.findAll();
    }

    // Get Results By Candidate
    public List<AiScreeningResult> getCandidateResults(
            Long candidateId) {

        return aiRepository.findByCandidateId(candidateId);
    }

    // Get Results By Job - Highest Match First
    public List<AiScreeningResult> getJobResults(
            Long jobId) {

        return aiRepository
                .findByJobIdOrderByMatchPercentageDesc(jobId);
    }

    // Get Result By ID
    public AiScreeningResult getResultById(Long id) {

        return aiRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Screening result not found"));
    }
}
