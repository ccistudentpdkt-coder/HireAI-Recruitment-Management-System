package AI_recruitment_system.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import AI_recruitment_system.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientIdAndRecipientType(
            Long recipientId,
            String recipientType
    );

    List<Notification> findByRecipientEmail(String recipientEmail);

    List<Notification> findByRecipientIdAndRecipientTypeAndIsRead(
            Long recipientId,
            String recipientType,
            boolean isRead
    );

    long countByRecipientIdAndRecipientTypeAndIsRead(
            Long recipientId,
            String recipientType,
            boolean isRead
    );

}
