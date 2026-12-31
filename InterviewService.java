package AI_recruitment_system.service;

import java.util.List;

import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.InterviewDto;
import AI_recruitment_system.entity.Interview;
import AI_recruitment_system.entity.JobApplication;
import AI_recruitment_system.repo.ApplicationRepository;
import AI_recruitment_system.repo.InterviewRepository;
import jakarta.transaction.Transactional;

@Service
public class InterviewService {
	private final InterviewRepository interviewRepository;

    private final ApplicationRepository applicationRepository;

    public InterviewService(
            InterviewRepository interviewRepository,
            ApplicationRepository applicationRepository) {

        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
    }

    // Schedule Interview
    @Transactional
    public Interview scheduleInterview(InterviewDto dto) {

        if (dto.getApplicationId() == null) {
            throw new RuntimeException("Application ID is required");
        }

        if (dto.getRecruiterId() == null) {
            throw new RuntimeException("Recruiter ID is required");
        }

        if (dto.getInterviewDateTime() == null) {
            throw new RuntimeException("Interview date and time required");
        }

        if (dto.getInterviewerName() == null ||
                dto.getInterviewerName().isBlank()) {
            throw new RuntimeException("Interviewer name is required");
        }

        // Check Application
        JobApplication application =
                applicationRepository.findById(dto.getApplicationId())
                .orElseThrow(() ->
                        new RuntimeException("Application not found"));

        // Allow interview only for eligible applications
        String applicationStatus = application.getStatus();

        if (!"SHORTLISTED".equalsIgnoreCase(applicationStatus)
                && !"UNDER_REVIEW".equalsIgnoreCase(applicationStatus)) {

            throw new RuntimeException(
                    "Only shortlisted or under-review candidates can be scheduled"
            );
        }

        // Create Interview
        Interview interview = new Interview();

        interview.setApplicationId(dto.getApplicationId());

        interview.setCandidateId(application.getCandidateId());

        interview.setRecruiterId(dto.getRecruiterId());

        interview.setInterviewerName(dto.getInterviewerName());

        interview.setInterviewType(dto.getInterviewType());

        interview.setInterviewDateTime(dto.getInterviewDateTime());

        interview.setMeetingLink(dto.getMeetingLink());

        interview.setLocation(dto.getLocation());

        interview.setNotes(dto.getNotes());

        interview.setStatus("SCHEDULED");

        // Update Application Status
        application.setStatus("INTERVIEW_SCHEDULED");

        applicationRepository.save(application);

        return interviewRepository.save(interview);
    }

    // Get All Interviews
    public List<Interview> getAllInterviews() {

        return interviewRepository.findAll();
    }

    // Get Interview By ID
    public Interview getInterviewById(Long id) {

        return interviewRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Interview not found"));
    }

    // Get Interviews By Candidate
    public List<Interview> getCandidateInterviews(Long candidateId) {

        return interviewRepository.findByCandidateId(candidateId);
    }

    // Get Interviews By Recruiter
    public List<Interview> getRecruiterInterviews(Long recruiterId) {

        return interviewRepository.findByRecruiterId(recruiterId);
    }

    // Get Interviews By Application
    public List<Interview> getApplicationInterviews(Long applicationId) {

        return interviewRepository.findByApplicationId(applicationId);
    }

    // Update Interview Details
    public Interview updateInterview(Long id, InterviewDto dto) {

        Interview interview = getInterviewById(id);

        if (dto.getInterviewDateTime() != null) {
            interview.setInterviewDateTime(dto.getInterviewDateTime());
        }

        if (dto.getInterviewerName() != null) {
            interview.setInterviewerName(dto.getInterviewerName());
        }

        if (dto.getInterviewType() != null) {
            interview.setInterviewType(dto.getInterviewType());
        }

        if (dto.getMeetingLink() != null) {
            interview.setMeetingLink(dto.getMeetingLink());
        }

        if (dto.getLocation() != null) {
            interview.setLocation(dto.getLocation());
        }

        if (dto.getNotes() != null) {
            interview.setNotes(dto.getNotes());
        }

        return interviewRepository.save(interview);
    }

    // Update Interview Status
    @Transactional
    public Interview updateInterviewStatus(Long id, String status) {

        Interview interview = getInterviewById(id);

        if (status == null) {
            throw new RuntimeException("Status is required");
        }

        String newStatus = status.toUpperCase();

        List<String> validStatuses = List.of(
                "SCHEDULED",
                "COMPLETED",
                "CANCELLED",
                "RESCHEDULED",
                "SELECTED",
                "REJECTED"
        );

        if (!validStatuses.contains(newStatus)) {
            throw new RuntimeException("Invalid interview status");
        }

        interview.setStatus(newStatus);

        // Update application status when final decision is made
        JobApplication application =
                applicationRepository.findById(interview.getApplicationId())
                .orElseThrow(() ->
                        new RuntimeException("Application not found"));

        if ("SELECTED".equals(newStatus)) {
            application.setStatus("SELECTED");
            applicationRepository.save(application);
        }

        if ("REJECTED".equals(newStatus)) {
            application.setStatus("REJECTED");
            applicationRepository.save(application);
        }

        return interviewRepository.save(interview);
    }

    // Get Interviews By Status
    public List<Interview> getInterviewsByStatus(String status) {

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Status is required");
        }

        return interviewRepository.findByStatus(status.toUpperCase());
    }

    // Delete Interview
    @Transactional
    public String deleteInterview(Long id) {

        Interview interview = getInterviewById(id);

        interviewRepository.delete(interview);

        return "Interview deleted successfully";
    }

}
