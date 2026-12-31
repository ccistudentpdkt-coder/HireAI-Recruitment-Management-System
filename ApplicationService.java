package AI_recruitment_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import AI_recruitment_system.dto.ApplicationDto;
import AI_recruitment_system.entity.Job;
import AI_recruitment_system.entity.JobApplication;
import AI_recruitment_system.entity.Resume;
import AI_recruitment_system.repo.ApplicationRepository;
import AI_recruitment_system.repo.JobRepository;
import AI_recruitment_system.repo.ResumeRepository;

@Service
public class ApplicationService {
	private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository) {

        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
    }

    // Apply For Job
    public JobApplication applyJob(ApplicationDto dto) {

        if (dto.getCandidateId() == null ||
            dto.getJobId() == null ||
            dto.getResumeId() == null) {

            throw new RuntimeException(
                "Candidate ID, Job ID and Resume ID are required"
            );
        }

        // Check Job
        Job job = jobRepository.findById(dto.getJobId())
                .orElseThrow(() ->
                    new RuntimeException("Job not found"));

        if (!"ACTIVE".equalsIgnoreCase(job.getStatus())) {
            throw new RuntimeException("Job is not active");
        }

        // Check Resume
        Resume resume = resumeRepository.findById(dto.getResumeId())
                .orElseThrow(() ->
                    new RuntimeException("Resume not found"));

        if (!resume.getCandidateId().equals(dto.getCandidateId())) {
            throw new RuntimeException(
                "This resume does not belong to the candidate"
            );
        }

        // Check Duplicate Application
        if (applicationRepository.existsByCandidateIdAndJobId(
                dto.getCandidateId(), dto.getJobId())) {

            throw new RuntimeException(
                "Candidate has already applied for this job"
            );
        }

        JobApplication application = new JobApplication();

        application.setCandidateId(dto.getCandidateId());

        application.setJobId(dto.getJobId());

        application.setResumeId(dto.getResumeId());

        application.setCoverLetter(dto.getCoverLetter());

        application.setStatus("APPLIED");

        return applicationRepository.save(application);
    }

    // Get All Applications
    public List<JobApplication> getAllApplications() {

        return applicationRepository.findAll();
    }

    // Get Application By ID
    public JobApplication getApplicationById(Long id) {

        return applicationRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Application not found"));
    }

    // Get Applications By Candidate
    public List<JobApplication> getCandidateApplications(
            Long candidateId) {

        return applicationRepository.findByCandidateId(candidateId);
    }

    // Get Applications By Job
    public List<JobApplication> getJobApplications(Long jobId) {

        return applicationRepository.findByJobId(jobId);
    }

    // Update Application Status
    @Transactional
    public JobApplication updateApplicationStatus(
            Long id,
            String status) {

        JobApplication application = getApplicationById(id);

        List<String> validStatuses = List.of(
                "APPLIED",
                "UNDER_REVIEW",
                "SHORTLISTED",
                "INTERVIEW_SCHEDULED",
                "SELECTED",
                "REJECTED"
        );

        if (status == null ||
            !validStatuses.contains(status.toUpperCase())) {

            throw new RuntimeException("Invalid application status");
        }

        application.setStatus(status.toUpperCase());

        return applicationRepository.save(application);
    }

    // Delete Application
    public String deleteApplication(Long id) {

        JobApplication application = getApplicationById(id);

        applicationRepository.delete(application);

        return "Application deleted successfully";
    }

    // Get Applications By Status
    public List<JobApplication> getApplicationsByStatus(
            String status) {

        return applicationRepository.findByStatus(
                status.toUpperCase()
        );
    }

}
