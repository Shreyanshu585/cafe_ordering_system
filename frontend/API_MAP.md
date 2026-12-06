# Backend API map and gaps
Read from commit b0cc7e0. Based on reading code; nothing was run.

All paths go through the gateway (8030). "Any" = any valid JWT.

## Auth
| Call | Body / params | Role | Returns |
|---|---|---|---|
| POST /api/auth/register | {name,email,password} | public | {token,userId,name,email,role,message} |
| POST /api/auth/login | {email,password} | public | same |
| GET /api/auth/validate | Authorization header | public | text; 401 if invalid |

Register always creates CUSTOMER. Token lasts 24 h.

## Categories {id,name,description,imageURL,active}
| Call | Role |
|---|---|
| GET /api/categories/active, GET /api/categories/{id} | CUSTOMER, ADMIN |
| GET /api/categories | ADMIN |
| POST /api/categories, PUT /api/categories/{id} (body: category) | ADMIN |
| PUT /api/categories/{id}/activate, /deactivate | ADMIN |

No delete. PUT does not change `active`.

## Products {id,name,description,price,imageURL,categoryId,available,active}
| Call | Role |
|---|---|
| GET /api/products/available, /category/{categoryId}, /{id} | CUSTOMER, ADMIN |
| GET /api/products | ADMIN |
| POST /api/products, PUT /{id}, DELETE /{id} | ADMIN |
| PUT /{id}/availability?available=true | ADMIN |

Delete only sets active=false; nothing reactivates. Create ignores available/active. Image is a URL; no upload.

## Menu (an 11th service, not in the spec)
GET /api/menu, /category/{categoryId}, /{menuId}, /search, /sorted are public.
Item: {menuItemId,productId,categoryId,displayOrder,visible,productName,description,price,imageURL,available,active}
Admin: POST /api/menu?productId&displayOrder, POST /bulk {productIds,startingDisplayOrder},
PUT /{id}/visibility?visible, PUT /{id}/display-order?displayOrder, DELETE /{id}, GET /admin/overview.

## Cart {id,userEmail,totalAmount,items:[{id,productId,productName,price,quantity,subtotal}]}
| Call | Role |
|---|---|
| GET /api/cart | CUSTOMER, ADMIN |
| POST /api/cart/add?productId&quantity | same |
| PUT /api/cart/update/{productId}?quantity | same |
| DELETE /api/cart/remove/{productId}, /clear | same |

GET fails ("Cart not found") for a user who never added anything.

## Orders {id,userEmail,totalAmount,status,orderDate,acceptedAt,preparingAt,estimatedReadyAt,readyAt,completedAt,items[]}
Status: PENDING, CONFIRMED, PREPARING, READY, COMPLETED, CANCELLED
| Call | Role / rule |
|---|---|
| POST /api/orders/place?tableId | own active session and non-empty cart; clears cart |
| GET /api/orders/my-orders, /{orderId} | own orders |
| PUT /{orderId}/cancel | own; PENDING or CONFIRMED |
| PUT /{orderId}/confirm-pickup | ORDER OWNER only; READY |
| PUT /{orderId}/accept, /reject | ADMIN; PENDING (reject sets CANCELLED) |
| PUT /{orderId}/start-preparing?preparationMinutes | ADMIN; CONFIRMED |
| GET /api/orders/admin/all | ADMIN |
| GET /api/orders/admin/all-with-payments -> [{order,payment}] | see gap 9 |

A scheduler moves PREPARING to READY when the estimate passes (checked every 30 s).

## Payments {id,orderId,userEmail,amount,paymentMethod,paymentStatus,transactionId,paymentDate,createdAt}
| Call | Role |
|---|---|
| POST /api/payments/create {orderId,paymentMethod: UPI/CARD/CASH, mockPaymentResult: SUCCESS/FAILED} | owner |
| GET /api/payments/{paymentId}, /my-payments | owner |
| GET /api/payments/admin/all | ADMIN |
| PUT /api/payments/admin/confirm-cash/{paymentId} | ADMIN |

Cash stays PENDING until confirmed. mockPaymentResult is required for UPI/CARD. Only FAILED can be retried.

## Tables {id,tableNumber,qrCode,status: AVAILABLE/OCCUPIED/INACTIVE,createdAt}
| Call | Role |
|---|---|
| GET/POST /api/tables, GET/PUT/DELETE /api/tables/{id} (body {tableNumber}) | ADMIN |
| GET /api/tables/{tableId}/qrcode -> PNG 300x300 | ADMIN |
| POST /api/table-sessions/start/{tableId} | CUSTOMER, ADMIN |
| GET /api/table-sessions/active/{tableId} (own session only) | CUSTOMER, ADMIN |
| PUT /api/table-sessions/close/{sessionId} | ADMIN |

Session: {sessionId,tableId,tableNumber,sessionToken,status,createdAt,closedAt}
QR text: {app.frontend.base-url}/menu?table={id} (configured as http://localhost:3000)

## Notifications {id,recipientEmail,title,message,notificationType,referenceId,isRead,createdAt}
GET /api/notifications, /unread, /unread/count (number); PUT /{id}/read, /read-all; DELETE /{id}; POST /api/notifications. Any.
Types: ORDER_PLACED, ORDER_CONFIRMED, ORDER_REJECTED, ORDER_PREPARING, ORDER_COMPLETED, ORDER_CANCELLED.

## Reviews {id,orderId,customerEmail,rating,comment,createdAt,updatedAt}
| Call | Role |
|---|---|
| POST /api/reviews, PUT/DELETE /{reviewId}, GET /my-reviews | CUSTOMER |
| GET /api/reviews, /{reviewId} | ADMIN |
| GET /api/reviews/average-rating -> number | public |

## Analytics (ADMIN)
- /api/analytics/overview: {revenue,orders,customers,payments}
- /revenue: todayRevenue, weeklyRevenue, monthlyRevenue, totalRevenue, cashRevenue, onlineRevenue, refundedAmount
- /orders: totalOrders, pendingOrders, confirmedOrders, preparingOrders, readyOrders, completedOrders, cancelledOrders, rejectedOrders (always 0)
- /customers: totalCustomers, activeCustomers, repeatCustomers, newCustomersToday (always 0)
- /payments: totalPayments, successfulPayments, pendingPayments, failedPayments, refundedPayments, cashPayments, upiPayments, cardPayments, totalCollectedAmount
- /top-selling-products: [{productId,productName,totalQuantitySold,totalRevenue}]

# Update at commit 5388180 (read, not run)
- New: GET /api/table-sessions/active (ADMIN) -> [{sessionId,tableId,tableNumber,customerEmail,status,createdAt}]
- Orders now include tableSessionId and tableNumber (string); orderDate is set for new orders.
- Reviews now check ownership, COMPLETED status and successful payment.
- all-with-payments is ADMIN only.
- Gaps 1, 2, 3, 6 and 9 below are addressed. Gap 4 is partly addressed (see 04-error-responses.patch).
- analytics-service imports com.shree.Model.OrderStatus, which is not in the repository.

# Gaps

## Blockers (need a backend change, awaiting approval)
1. Tables cannot be freed from the UI. Closing needs a sessionId, and no admin endpoint lists sessions. A used table stays OCCUPIED.
   Fix: add ADMIN `GET /api/table-sessions/active` returning all active sessions.
2. Reviews are not validated. Any customer can review any orderId, including unpaid or someone else's.
   Fix: review-service checks ownership, COMPLETED, and SUCCESS payment.
3. orderDate is never set: Order.onCreate() lacks @PrePersist. Order dates are null and "active customers today" stays 0.
   Fix: add the annotation (old rows stay null).

## Important
4. Business errors are thrown as RuntimeException with no handler (except menu-service). Expect generic 403 or 500 (inferred; verify by running), so "table occupied" cannot be told apart from other failures.
   Fix: exception handlers returning 404/409 with a message.
5. Online payment is a mock: the customer's browser chooses SUCCESS or FAILED. The UI must label it as a demo; not safe for real money.
6. OrderDTO has no table number, so admin cannot see which table ordered. Fix: add it to the DTO.
7. No CORS configuration. Development uses the Vite proxy; production needs a reverse proxy or gateway CORS.
8. QR base URL is localhost:3000, but Vite uses 5173 and phones cannot open localhost. Set it to http://<your-PC-LAN-IP>:5173 for testing. Existing tables keep their old stored URL; update does not regenerate it.
9. all-with-payments has no ADMIN rule in order-service; it relies on payment-service rejecting the customer. Fix: add the rule.

## Limits the UI will work around
10. No customer list endpoint. Admin "Customers" can only be derived from orders (email, order count, totals).
11. No endpoint for public reviews; the home page can show the average only.
12. No daily/weekly/monthly series. Charts will be computed from /api/payments/admin/all.
13. No ORDER_READY notification (the scheduler does not publish one). Tracking uses polling.
14. Admin cannot confirm pickup; the customer gets that button.
15. Categories and products need login; the public home page will use /api/menu, which lists only items added to the menu.
16. Table create does not check duplicate numbers; deleting a table with past sessions will probably fail.
17. Register validation is not enforced (UserDTO has no constraints), so the form must validate.

## Setup notes
- Admin account: register normally, then in cafe_authdb run `UPDATE user SET role='ADMIN' WHERE email='you@example.com';` and log in again.
- jwt.secret in the repo is a short placeholder. All services need the same real secret of at least 32 characters locally.
