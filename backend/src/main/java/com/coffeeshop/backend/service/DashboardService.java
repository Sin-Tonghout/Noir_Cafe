package com.coffeeshop.backend.service;

import com.coffeeshop.backend.dto.DashboardSummaryResponse;
import com.coffeeshop.backend.dto.OrderResponse;
import com.coffeeshop.backend.entity.OrderStatus;
import com.coffeeshop.backend.entity.Role;
import com.coffeeshop.backend.repository.CategoryRepository;
import com.coffeeshop.backend.repository.OrderRepository;
import com.coffeeshop.backend.repository.ProductRepository;
import com.coffeeshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderService orderService;

    public DashboardSummaryResponse getSummary() {
        BigDecimal totalSales = orderRepository
                .sumTotalAmountExcludingStatus(OrderStatus.CANCELLED)
                .orElse(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        long totalCustomers = userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.CUSTOMER)
                .count();

        long totalProducts = productRepository.count();
        long availableProducts = productRepository.findAll()
                .stream()
                .filter(product -> Boolean.TRUE.equals(product.getAvailable()))
                .count();

        return DashboardSummaryResponse.builder()
                .totalSales(totalSales)
                .totalOrders(orderRepository.count())
                .pendingOrders(orderRepository.countByStatus(OrderStatus.PENDING))
                .confirmedOrders(orderRepository.countByStatus(OrderStatus.CONFIRMED))
                .preparingOrders(orderRepository.countByStatus(OrderStatus.PREPARING))
                .readyOrders(orderRepository.countByStatus(OrderStatus.READY))
                .completedOrders(orderRepository.countByStatus(OrderStatus.COMPLETED))
                .cancelledOrders(orderRepository.countByStatus(OrderStatus.CANCELLED))
                .totalCustomers(totalCustomers)
                .totalProducts(totalProducts)
                .availableProducts(availableProducts)
                .totalCategories(categoryRepository.count())
                .build();
    }

    public List<OrderResponse> getRecentOrders() {
        return orderRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(orderService::toOrderResponse)
                .toList();
    }
}