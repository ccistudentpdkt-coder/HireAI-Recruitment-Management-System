package AI_recruitment_system.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.AdminDto;
import AI_recruitment_system.entity.Admin;
import AI_recruitment_system.repo.AdminRepository;

@Service
public class Adminservice {

    private final AdminRepository repository;
    private final PasswordEncoder passwordEncoder;

    // Constructor injection: Spring supplies both required dependencies.
    public Adminservice(AdminRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public Admin registerAdmin(AdminDto dto) {
        if (repository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Admin admin = new Admin();
        admin.setName(dto.getName());
        admin.setEmail(dto.getEmail());
        admin.setPassword(passwordEncoder.encode(dto.getPassword()));
        admin.setPhone(dto.getPhone());
        admin.setRole("ADMIN");

        return repository.save(admin);
    }

    public List<Admin> getAllAdmins() {
        return repository.findAll();
    }

    public Admin getAdminById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }

    public Admin updateAdmin(Long id, AdminDto dto) {
        Admin admin = getAdminById(id);
        admin.setName(dto.getName());
        admin.setEmail(dto.getEmail());
        admin.setPhone(dto.getPhone());
        return repository.save(admin);
    }

    public String deleteAdmin(Long id) {
        Admin admin = getAdminById(id);
        repository.delete(admin);
        return "Admin deleted successfully";
    }
}
