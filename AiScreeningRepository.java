package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.AiScreeningResult;

public interface AiScreeningRepository extends JpaRepository<AiScreeningResult, Long> {

    List<AiScreeningResult> findByCandidateId(Long candidateId);

    List<AiScreeningResult> findByJobIdOrderByMatchPercentageDesc(
            Long jobId
    );
}
