package AI_recruitment_system.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "interviews")
public class Interview {
	   @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;

	    private Long applicationId;

	    private Long candidateId;

	    private Long recruiterId;

	    private String interviewerName;

	    private String interviewType;

	    private LocalDateTime interviewDateTime;

	    private String meetingLink;

	    private String location;

	    @Column(length = 1000)
	    private String notes;

	    private String status;

	    private LocalDateTime createdAt;

	    private LocalDateTime updatedAt;

		public Long getId() {
			return id;
		}

		public void setId(Long id) {
			this.id = id;
		}

		public Long getApplicationId() {
			return applicationId;
		}

		public void setApplicationId(Long applicationId) {
			this.applicationId = applicationId;
		}

		public Long getCandidateId() {
			return candidateId;
		}

		public void setCandidateId(Long candidateId) {
			this.candidateId = candidateId;
		}

		public Long getRecruiterId() {
			return recruiterId;
		}

		public void setRecruiterId(Long recruiterId) {
			this.recruiterId = recruiterId;
		}

		public String getInterviewerName() {
			return interviewerName;
		}

		public void setInterviewerName(String interviewerName) {
			this.interviewerName = interviewerName;
		}

		public String getInterviewType() {
			return interviewType;
		}

		public void setInterviewType(String interviewType) {
			this.interviewType = interviewType;
		}

		public LocalDateTime getInterviewDateTime() {
			return interviewDateTime;
		}

		public void setInterviewDateTime(LocalDateTime interviewDateTime) {
			this.interviewDateTime = interviewDateTime;
		}

		public String getMeetingLink() {
			return meetingLink;
		}

		public void setMeetingLink(String meetingLink) {
			this.meetingLink = meetingLink;
		}

		public String getLocation() {
			return location;
		}

		public void setLocation(String location) {
			this.location = location;
		}

		public String getNotes() {
			return notes;
		}

		public void setNotes(String notes) {
			this.notes = notes;
		}

		public String getStatus() {
			return status;
		}

		public void setStatus(String status) {
			this.status = status;
		}

		public LocalDateTime getCreatedAt() {
			return createdAt;
		}

		public void setCreatedAt(LocalDateTime createdAt) {
			this.createdAt = createdAt;
		}

		public LocalDateTime getUpdatedAt() {
			return updatedAt;
		}

		public void setUpdatedAt(LocalDateTime updatedAt) {
			this.updatedAt = updatedAt;
		}
}
