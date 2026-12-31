package AI_recruitment_system.service;

import java.util.List;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.CandidateDto;
import AI_recruitment_system.entity.Candidate;
import AI_recruitment_system.repo.CandidateRepository;

@Service
public class CandidateService {
	 private final CandidateRepository repository;

	    private final BCryptPasswordEncoder passwordEncoder =
	            new BCryptPasswordEncoder();

	    public CandidateService(CandidateRepository repository) {
	        this.repository = repository;
	    }

	    // Candidate Registration
	    public Candidate registerCandidate(CandidateDto dto) {

	        if (repository.existsByEmail(dto.getEmail())) {
	            throw new RuntimeException("Email already registered");
	        }

	        Candidate candidate = new Candidate();

	        candidate.setFullName(dto.getFullName());
	        candidate.setEmail(dto.getEmail());
	        candidate.setPhone(dto.getPhone());

	        candidate.setPassword(
	                passwordEncoder.encode(dto.getPassword())
	        );

	        candidate.setSkills(dto.getSkills());
	        candidate.setExperienceYears(dto.getExperienceYears());
	        candidate.setEducation(dto.getEducation());
	        candidate.setLocation(dto.getLocation());
	        candidate.setResumeUrl(dto.getResumeUrl());

	        candidate.setStatus("ACTIVE");

	        return repository.save(candidate);
	    }

	    // Get All Candidates
	    public List<Candidate> getAllCandidates() {

	        return repository.findAll();
	    }

	    // Get Candidate By ID
	    public Candidate getCandidateById(Long id) {

	        return repository.findById(id)
	                .orElseThrow(() ->
	                        new RuntimeException("Candidate not found"));
	    }

	    // Get Candidate By Email
	    public Candidate getCandidateByEmail(String email) {

	        return repository.findByEmail(email)
	                .orElseThrow(() ->
	                        new RuntimeException("Candidate not found"));
	    }

	    // Update Candidate
	    public Candidate updateCandidate(
	            Long id, CandidateDto dto) {

	        Candidate candidate = getCandidateById(id);

	        if (!candidate.getEmail().equals(dto.getEmail())
	                && repository.existsByEmail(dto.getEmail())) {
	            throw new RuntimeException("Email already registered");
	        }

	        candidate.setFullName(dto.getFullName());
	        candidate.setEmail(dto.getEmail());
	        candidate.setPhone(dto.getPhone());
	        candidate.setSkills(dto.getSkills());
	        candidate.setExperienceYears(dto.getExperienceYears());
	        candidate.setEducation(dto.getEducation());
	        candidate.setLocation(dto.getLocation());
	        candidate.setResumeUrl(dto.getResumeUrl());

	        return repository.save(candidate);
	    }

	    // Delete Candidate
	    public String deleteCandidate(Long id) {

	        Candidate candidate = getCandidateById(id);

	        repository.delete(candidate);

	        return "Candidate deleted successfully";
	    }
	}
