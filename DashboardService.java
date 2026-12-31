package AI_recruitment_system.service;

import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.DashboardDto;
import AI_recruitment_system.repo.ApplicationRepository;
import AI_recruitment_system.repo.CandidateRepository;
import AI_recruitment_system.repo.InterviewRepository;
import AI_recruitment_system.repo.JobRepository;
import AI_recruitment_system.repo.NotificationRepository;
import AI_recruitment_system.repo.RecruiterRepository;
import AI_recruitment_system.repo.ResumeRepository;

@Service
public class DashboardService {
	private final CandidateRepository candidateRepository;
    private final RecruiterRepository recruiterRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final NotificationRepository notificationRepository;

    public DashboardService(
            CandidateRepository candidateRepository,
            RecruiterRepository recruiterRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            NotificationRepository notificationRepository) {

        this.candidateRepository = candidateRepository;
        this.recruiterRepository = recruiterRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.notificationRepository = notificationRepository;
    }

    public DashboardDto getDashboardData() {

        DashboardDto dashboard = new DashboardDto();

        dashboard.setTotalCandidates(
                candidateRepository.count());

        dashboard.setTotalRecruiters(
                recruiterRepository.count());

        dashboard.setTotalJobs(
                jobRepository.count());

        dashboard.setActiveJobs(
                jobRepository.countByStatus("ACTIVE"));

        dashboard.setTotalResumes(
                resumeRepository.count());

        dashboard.setTotalApplications(
                applicationRepository.count());

        dashboard.setShortlistedApplications(
                applicationRepository.countByStatus("SHORTLISTED"));

        dashboard.setTotalInterviews(
                interviewRepository.count());

        dashboard.setCompletedInterviews(
                interviewRepository.countByStatus("COMPLETED"));

        dashboard.setTotalNotifications(
                notificationRepository.count());

        return dashboard;
    }

}
