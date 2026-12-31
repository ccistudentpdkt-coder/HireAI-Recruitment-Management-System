package AI_recruitment_system.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.RecruiterDto;
import AI_recruitment_system.entity.Recruiter;
import AI_recruitment_system.repo.RecruiterRepository;

@Service
public class RecruiterService {
	private final RecruiterRepository repository;

    private final PasswordEncoder passwordEncoder;

    public RecruiterService(
            RecruiterRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    // Recruiter Registration
    public Recruiter registerRecruiter(RecruiterDto dto) {

        if (repository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        Recruiter recruiter = new Recruiter();

        recruiter.setFullName(dto.getFullName());
        recruiter.setEmail(dto.getEmail());
        recruiter.setPhone(dto.getPhone());

        recruiter.setPassword(
        	    passwordEncoder.encode(dto.getPassword())
        	);

        recruiter.setCompanyName(dto.getCompanyName());
        recruiter.setDesignation(dto.getDesignation());
        recruiter.setCompanyWebsite(dto.getCompanyWebsite());
        recruiter.setLocation(dto.getLocation());

        recruiter.setStatus("ACTIVE");

        return repository.save(recruiter);
    }

    // Get All Recruiters
    public List<Recruiter> getAllRecruiters() {

        return repository.findAll();
    }

    // Get Recruiter By ID
    public Recruiter getRecruiterById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Recruiter not found"));
    }

    // Get Recruiter By Email
    public Recruiter getRecruiterByEmail(String email) {

        return repository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Recruiter not found"));
    }

    // Update Recruiter
    public Recruiter updateRecruiter(
            Long id, RecruiterDto dto) {

        Recruiter recruiter = getRecruiterById(id);

        if (!recruiter.getEmail().equals(dto.getEmail())
                && repository.existsByEmail(dto.getEmail())) {

            throw new RuntimeException("Email already registered");
        }

        recruiter.setFullName(dto.getFullName());
        recruiter.setEmail(dto.getEmail());
        recruiter.setPhone(dto.getPhone());
        recruiter.setCompanyName(dto.getCompanyName());
        recruiter.setDesignation(dto.getDesignation());
        recruiter.setCompanyWebsite(dto.getCompanyWebsite());
        recruiter.setLocation(dto.getLocation());

        return repository.save(recruiter);
    }

    // Delete Recruiter
    public String deleteRecruiter(Long id) {

        Recruiter recruiter = getRecruiterById(id);

        repository.delete(recruiter);

        return "Recruiter deleted successfully";
    }
}
