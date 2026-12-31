package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Job;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByRecruiterId(Long recruiterId);

    long countByStatus(String status);

    List<Job> findByTitleContainingIgnoreCaseOrCompanyNameContainingIgnoreCaseOrLocationContainingIgnoreCase(
            String title,
            String companyName,
            String location
    );
}
