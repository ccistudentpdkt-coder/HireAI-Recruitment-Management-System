package AI_recruitment_system.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Recruiter;

public interface RecruiterRepository extends JpaRepository<Recruiter, Long> {

    Optional<Recruiter> findByEmail(String email);

    boolean existsByEmail(String email);
}
