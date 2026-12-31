package AI_recruitment_system.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Admin;

public interface AdminRepository extends JpaRepository<Admin, Long> {
	Optional<Admin> findByEmail(String email);

    boolean existsByEmail(String email);
}
