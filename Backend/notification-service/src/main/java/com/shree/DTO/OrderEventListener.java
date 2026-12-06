package com.shree.DTO;

import com.shree.Service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrderEventListener {

    private final NotificationService notificationService;

    // Comma-separated admin login emails, set in application.yaml. Empty = no admin notifications.
    @Value("${app.notification.admin-emails:}")
    private String adminEmails;

    @RabbitListener(queues = "cafe.notification.queue")
    public void receiveOrderEvent(OrderEventDTO event) {

        System.out.println(
                "Received order event: " + event.getEventType()
        );

        NotificationDTO notification = NotificationDTO.builder()
                .recipientEmail(event.getCustomerEmail())
                .title(getTitle(event.getEventType()))
                .message(event.getMessage())
                .notificationType(event.getEventType())
                .referenceId(event.getOrderId())
                .isRead(false)
                .build();

        notificationService.createNotification(notification);

        notifyAdmins(event);

        System.out.println(
                "Notification saved for: " + event.getCustomerEmail()
        );
    }

    private void notifyAdmins(OrderEventDTO event) {

        String text = switch (event.getEventType()) {
            case "ORDER_PLACED" -> "New order #" + event.getOrderId() + " is waiting for your approval.";
            case "ORDER_CANCELLED" -> "Order #" + event.getOrderId() + " was cancelled by the customer.";
            case "ORDER_COMPLETED" -> "Order #" + event.getOrderId() + " has been completed.";
            default -> null;
        };
        if (text == null || adminEmails == null || adminEmails.isBlank()) {
            return;
        }

        for (String email : adminEmails.split(",")) {
            if (email.isBlank()) {
                continue;
            }
            notificationService.createNotification(
                    NotificationDTO.builder()
                            .recipientEmail(email.trim())
                            .title(getTitle(event.getEventType()))
                            .message(text)
                            .notificationType(event.getEventType())
                            .referenceId(event.getOrderId())
                            .isRead(false)
                            .build());
        }
    }

    private String getTitle(String eventType) {

        return switch (eventType) {
            case "ORDER_PLACED" -> "Order Placed";
            case "ORDER_CONFIRMED" -> "Order Confirmed";
            case "ORDER_REJECTED" -> "Order Rejected";
            case "ORDER_PREPARING" -> "Order Preparing";
            case "ORDER_READY" -> "Order Ready";
            case "ORDER_COMPLETED" -> "Order Completed";
            case "ORDER_CANCELLED" -> "Order Cancelled";
            default -> "Order Update";
        };
    }
}