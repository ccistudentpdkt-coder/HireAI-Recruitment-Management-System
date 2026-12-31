package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Resume;

public interface ResumeRepository extends JpaRepository<Resume, Long> {

    List<Resume> findByCandidateId(Long candidateId);

    boolean existsByCandidateId(Long candidateId);
}