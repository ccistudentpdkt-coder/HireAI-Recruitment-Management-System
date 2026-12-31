package AI_recruitment_system.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Candidate;

public interface CandidateRepository  extends JpaRepository<Candidate, Long> {

    Optional<Candidate> findByEmail(String email);

    boolean existsByEmail(String email);
} 


