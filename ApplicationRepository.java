package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.JobApplication;

public interface ApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByCandidateId(Long candidateId);

    List<JobApplication> findByJobId(Long jobId);

    boolean existsByCandidateIdAndJobId(
            Long candidateId,
            Long jobId
    );

    List<JobApplication> findByStatus(String status);

    long countByStatus(String status);

}
