package AI_recruitment_system.service;

import java.util.List;

import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.JobDto;
import AI_recruitment_system.entity.Job;
import AI_recruitment_system.repo.JobRepository;

@Service
public class JobService {
	private final JobRepository repository;

    public JobService(JobRepository repository) {
        this.repository = repository;
    }

    // Create Job
    public Job createJob(JobDto dto) {

        Job job = new Job();

        job.setTitle(dto.getTitle());
        job.setDescription(dto.getDescription());
        job.setCompanyName(dto.getCompanyName());
        job.setLocation(dto.getLocation());
        job.setJobType(dto.getJobType());
        job.setExperienceRequired(dto.getExperienceRequired());
        job.setSalary(dto.getSalary());
        job.setSkillsRequired(dto.getSkillsRequired());
        job.setRecruiterId(dto.getRecruiterId());
        job.setApplicationDeadline(dto.getApplicationDeadline());
        job.setStatus("ACTIVE");

        return repository.save(job);
    }

    // Get All Jobs
    public List<Job> getAllJobs() {
        return repository.findAll();
    }

    // Get Job By ID
    public Job getJobById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Job not found with ID: " + id));
    }

    // Update Job
    public Job updateJob(Long id, JobDto dto) {

        Job job = getJobById(id);

        job.setTitle(dto.getTitle());
        job.setDescription(dto.getDescription());
        job.setCompanyName(dto.getCompanyName());
        job.setLocation(dto.getLocation());
        job.setJobType(dto.getJobType());
        job.setExperienceRequired(dto.getExperienceRequired());
        job.setSalary(dto.getSalary());
        job.setSkillsRequired(dto.getSkillsRequired());
        job.setApplicationDeadline(dto.getApplicationDeadline());

        return repository.save(job);
    }

    // Delete Job
    public String deleteJob(Long id) {

        Job job = getJobById(id);

        repository.delete(job);

        return "Job deleted successfully";
    }

    // Search Job
    public List<Job> searchJobs(String keyword) {

        return repository
                .findByTitleContainingIgnoreCaseOrCompanyNameContainingIgnoreCaseOrLocationContainingIgnoreCase(
                        keyword, keyword, keyword
                );
    }

    // Get Jobs By Recruiter
    public List<Job> getJobsByRecruiter(Long recruiterId) {

        return repository.findByRecruiterId(recruiterId);
    }
}
