package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Interview;

public interface InterviewRepository  extends JpaRepository<Interview, Long> {

    List<Interview> findByCandidateId(Long candidateId);

    List<Interview> findByRecruiterId(Long recruiterId);

    List<Interview> findByApplicationId(Long applicationId);

    List<Interview> findByStatus(String status);

    long countByStatus(String status);
}
