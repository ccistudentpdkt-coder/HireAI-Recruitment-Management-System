package AI_recruitment_system.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "admins")
public class Admin {
	 @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long Id;

	    private String Name;

	    @Column(unique = true, nullable = false)
	    private String Email;

	    @JsonIgnore
    private String Password;

	    private String Phone;

	    private String Role;

	    private LocalDateTime createdAt;

		public Long getId() {
			return Id;
		}

		public void setId(Long id) {
			this.Id = id;
		}

		public String getName() {
			return Name;
		}

		public void setName(String name) {
			this.Name = name;
		}

		public String getEmail() {
			return Email;
		}

		public void setEmail(String email) {
			this.Email = email;
		}

		public String getPassword() {
			return Password;
		}

		public void setPassword(String password) {
			this.Password = password;
		}

		public String getPhone() {
			return Phone;
		}

		public void setPhone(String phone) {
			this.Phone = phone;
		}

		public String getRole() {
			return Role;
		}

		public void setRole(String role) {
			this.Role = role;
		}

		public LocalDateTime getCreatedAt() {
			return createdAt;
		}

		public void setCreatedAt(LocalDateTime createdAt) {
			this.createdAt = createdAt;
		}
}
