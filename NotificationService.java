package AI_recruitment_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import AI_recruitment_system.dto.NotificationDto;
import AI_recruitment_system.entity.Notification;
import AI_recruitment_system.repo.NotificationRepository;

@Service
public class NotificationService {
	private final NotificationRepository repository;

    private final JavaMailSender mailSender;

    @Value ("${spring.mail.username:}")
    private String senderEmail;

    public NotificationService(
            NotificationRepository repository,
            @Autowired(required = false) JavaMailSender mailSender) {

        this.repository = repository;
        this.mailSender = mailSender;
    }

    // Create Notification
    public Notification createNotification(NotificationDto dto) {

        if (dto.getRecipientId() == null) {
            throw new RuntimeException("Recipient ID is required");
        }

        if (dto.getRecipientType() == null ||
                (!dto.getRecipientType().equalsIgnoreCase("CANDIDATE")
                && !dto.getRecipientType().equalsIgnoreCase("RECRUITER"))) {

            throw new RuntimeException(
                    "Recipient type must be CANDIDATE or RECRUITER"
            );
        }

        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new RuntimeException("Notification title is required");
        }

        if (dto.getMessage() == null || dto.getMessage().isBlank()) {
            throw new RuntimeException("Notification message is required");
        }

        Notification notification = new Notification();

        notification.setRecipientId(dto.getRecipientId());

        notification.setRecipientType(
                dto.getRecipientType().toUpperCase()
        );

        notification.setRecipientEmail(dto.getRecipientEmail());

        notification.setTitle(dto.getTitle());

        notification.setMessage(dto.getMessage());

        notification.setNotificationType(
                dto.getNotificationType() == null
                        ? "GENERAL"
                        : dto.getNotificationType().toUpperCase()
        );

        notification.setRead(false);

        // Save Notification
        Notification savedNotification = repository.save(notification);

        // Send Email If Requested
        if (dto.isSendEmail()) {

            sendEmail(
                    dto.getRecipientEmail(),
                    dto.getTitle(),
                    dto.getMessage()
            );
        }

        return savedNotification;
    }

    // Send Email
    public String sendEmail(
            String toEmail,
            String subject,
            String message) {

        if (toEmail == null || toEmail.isBlank()) {
            return "Email address is required";
        }

        if (mailSender == null || senderEmail == null
                || senderEmail.isBlank()) {
            return "Email service is not configured";
        }

        try {

            SimpleMailMessage mail = new SimpleMailMessage();

            mail.setFrom(senderEmail);

            mail.setTo(toEmail);

            mail.setSubject(subject);

            mail.setText(message);

            mailSender.send(mail);

            return "Email sent successfully";

        } catch (MailException e) {

            return "Email sending failed: " + e.getMessage();
        }
    }

    // Get All Notifications
    public List<Notification> getAllNotifications() {

        return repository.findAll();
    }

    // Get Notifications By Recipient
    public List<Notification> getNotifications(
            Long recipientId,
            String recipientType) {

        return repository.findByRecipientIdAndRecipientType(
                recipientId,
                recipientType.toUpperCase()
        );
    }

    // Get Notifications By Email
    public List<Notification> getNotificationsByEmail(String email) {

        return repository.findByRecipientEmail(email);
    }

    // Get Unread Notifications
    public List<Notification> getUnreadNotifications(
            Long recipientId,
            String recipientType) {

        return repository.findByRecipientIdAndRecipientTypeAndIsRead(
                recipientId,
                recipientType.toUpperCase(),
                false
        );
    }

    // Count Unread Notifications
    public long countUnreadNotifications(
            Long recipientId,
            String recipientType) {

        return repository.countByRecipientIdAndRecipientTypeAndIsRead(
                recipientId,
                recipientType.toUpperCase(),
                false
        );
    }

    // Mark Notification As Read
    public Notification markAsRead(Long id) {

        Notification notification = getNotificationById(id);

        notification.setRead(true);

        return repository.save(notification);
    }

    // Mark All Notifications As Read
    public String markAllAsRead(
            Long recipientId,
            String recipientType) {

        List<Notification> notifications =
                repository.findByRecipientIdAndRecipientType(
                        recipientId,
                        recipientType.toUpperCase()
                );

        for (Notification notification : notifications) {

            notification.setRead(true);
        }

        repository.saveAll(notifications);

        return "All notifications marked as read";
    }

    // Get Notification By ID
    public Notification getNotificationById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));
    }

    // Delete Notification
    public String deleteNotification(Long id) {

        Notification notification = getNotificationById(id);

        repository.delete(notification);

        return "Notification deleted successfully";
    }
}
