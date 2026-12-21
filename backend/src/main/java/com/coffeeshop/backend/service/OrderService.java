package com.coffeeshop.backend.service;

import com.coffeeshop.backend.dto.CreateOrderRequest;
import com.coffeeshop.backend.dto.OrderItemRequest;
import com.coffeeshop.backend.dto.OrderItemResponse;
import com.coffeeshop.backend.dto.OrderResponse;
import com.coffeeshop.backend.entity.Order;
import com.coffeeshop.backend.entity.OrderItem;
import com.coffeeshop.backend.entity.OrderStatus;
import com.coffeeshop.backend.entity.PaymentMethod;
import com.coffeeshop.backend.entity.Product;
import com.coffeeshop.backend.entity.User;
import com.coffeeshop.backend.exception.BadRequestException;
import com.coffeeshop.backend.exception.ResourceNotFoundException;
import com.coffeeshop.backend.repository.OrderRepository;
import com.coffeeshop.backend.repository.ProductRepository;
import com.coffeeshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS;

    static {
        EnumMap<OrderStatus, Set<OrderStatus>> map = new EnumMap<>(OrderStatus.class);
        map.put(OrderStatus.PENDING, EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED));
        map.put(OrderStatus.CONFIRMED, EnumSet.of(OrderStatus.PREPARING, OrderStatus.CANCELLED));
        map.put(OrderStatus.PREPARING, EnumSet.of(OrderStatus.READY, OrderStatus.CANCELLED));
        map.put(OrderStatus.READY, EnumSet.of(OrderStatus.COMPLETED, OrderStatus.CANCELLED));
        map.put(OrderStatus.COMPLETED, EnumSet.noneOf(OrderStatus.class));
        map.put(OrderStatus.CANCELLED, EnumSet.noneOf(OrderStatus.class));
        ALLOWED_TRANSITIONS = map;
    }

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request, Authentication authentication) {
        User customer = getUserByEmail(authentication.getName());

        // Merge duplicate productIds in the same order while keeping submission order
        Map<Long, Integer> mergedQuantities = new LinkedHashMap<>();
        for (OrderItemRequest itemReq : request.getItems()) {
            if (itemReq == null || itemReq.getProductId() == null || itemReq.getQuantity() == null) {
                throw new BadRequestException("Each order item must include a valid productId and quantity");
            }
            if (itemReq.getQuantity() <= 0) {
                throw new BadRequestException("Quantity must be greater than zero");
            }
            Long productId = itemReq.getProductId();
            int currentQty = mergedQuantities.getOrDefault(productId, 0);
            int combinedQty;
            try {
                combinedQty = Math.addExact(currentQty, itemReq.getQuantity());
            } catch (ArithmeticException ex) {
                throw new BadRequestException("Quantity is too large for product id: " + productId);
            }
            mergedQuantities.put(productId, combinedQty);
        }

        PaymentMethod paymentMethod = request.getPaymentMethod() != null
                ? request.getPaymentMethod()
                : PaymentMethod.CASH;

        Order order = Order.builder()
                .user(customer)
                .status(OrderStatus.PENDING)
                .paymentMethod(paymentMethod)
                .totalAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        for (Map.Entry<Long, Integer> entry : mergedQuantities.entrySet()) {
            Long productId = entry.getKey();
            Integer quantity = entry.getValue();

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

            if (!Boolean.TRUE.equals(product.getAvailable())) {
                throw new BadRequestException("Product is currently unavailable: " + product.getName());
            }
            if (product.getCategory() != null && !Boolean.TRUE.equals(product.getCategory().getActive())) {
                throw new BadRequestException("Product category is currently inactive: " + product.getName());
            }

            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal subtotal = unitPrice
                    .multiply(BigDecimal.valueOf(quantity))
                    .setScale(2, RoundingMode.HALF_UP);

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .quantity(quantity)
                    .unitPrice(unitPrice)
                    .subtotal(subtotal)
                    .build();

            order.addItem(orderItem);
            totalAmount = totalAmount.add(subtotal);
        }

        order.setTotalAmount(totalAmount.setScale(2, RoundingMode.HALF_UP));
        return toOrderResponse(orderRepository.save(order));
    }

    public List<OrderResponse> getMyOrders(Authentication authentication) {
        User customer = getUserByEmail(authentication.getName());
        return orderRepository.findByUserIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(this::toOrderResponse)
                .toList();
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toOrderResponse)
                .toList();
    }

    public OrderResponse getOrderById(Long id, Authentication authentication) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        if (!isAdmin(authentication)) {
            User currentUser = getUserByEmail(authentication.getName());
            if (!order.getUser().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to access this order");
            }
        }
        return toOrderResponse(order);
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatus newStatus) {
        if (newStatus == null) {
            throw new BadRequestException("Order status is required");
        }
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        OrderStatus currentStatus = order.getStatus();
        if (currentStatus == newStatus) {
            throw new BadRequestException("Order is already in status: " + newStatus);
        }

        Set<OrderStatus> allowedNext = ALLOWED_TRANSITIONS.getOrDefault(
                currentStatus,
                EnumSet.noneOf(OrderStatus.class)
        );
        if (!allowedNext.contains(newStatus)) {
            throw new BadRequestException(
                    "Invalid status transition from " + currentStatus + " to " + newStatus
            );
        }

        order.setStatus(newStatus);
        return toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancelOrder(Long id, Authentication authentication) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        boolean admin = isAdmin(authentication);
        if (!admin) {
            User currentUser = getUserByEmail(authentication.getName());
            if (!order.getUser().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to cancel this order");
            }
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled");
        }
        if (order.getStatus() == OrderStatus.COMPLETED) {
            throw new BadRequestException("Completed orders cannot be cancelled");
        }
        if (!admin && order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new BadRequestException("Order cannot be cancelled in status: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        return toOrderResponse(orderRepository.save(order));
    }

    public OrderResponse toOrderResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems()
                .stream()
                .map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subtotal(item.getSubtotal())
                        .build())
                .toList();

        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .customerName(order.getUser().getFullName())
                .customerEmail(order.getUser().getEmail())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .createdAt(order.getCreatedAt())
                .items(itemResponses)
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }
}