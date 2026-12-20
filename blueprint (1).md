# CoffeeShop Management System --- Project Blueprint

**Course:** Final Backend Course Project\
**Duration:** 4 weeks (28 days)\
**Project type:** Full-stack web application\
**Architecture:** Separate frontend and backend in one GitHub repository

------------------------------------------------------------------------

## 1. Project Overview

**Project name:** Café Noir — Coffee Shop Management System

**Shop name:** Café Noir

Build a web-based coffee shop management system. Customers can browse
coffee products, register, log in, add products to a cart, place orders,
and view their order history. Administrators can manage categories,
products, customers, and orders.

### Objectives

-   Build a separate frontend and backend.
-   Develop RESTful APIs using Java Spring Boot.
-   Connect Spring Boot to a local MySQL database through Ampps.
-   Implement authentication and authorization using Spring Security and
    JWT.
-   Implement centralized exception handling and request validation.
-   Test APIs independently using Postman.
-   Integrate the frontend with the backend through HTTP requests and
    JSON.
-   Deploy the application at the end of the four-week schedule.

### Scope decisions

Keep the project achievable for a school assignment. Do not include
online payment, delivery tracking, loyalty points, multiple branches, or
advanced inventory management in the first version.

Customers place orders and pay at the coffee shop using cash.

------------------------------------------------------------------------

## 2. Brand Identity and CSS-Only Logo

**Official shop name:** Café Noir

### Brand direction

Use a premium, minimal, elegant coffee-shop identity.

| Brand element | Value |
|---|---|
| Espresso | `#211A17` |
| Coffee brown | `#6F4E37` |
| Caramel accent | `#C68B59` |
| Cream | `#F5EBDD` |
| Logo font | Georgia, serif |
| Supporting font | Arial or the site's body font |
| Tagline | `COFFEE · CRAFT · CULTURE` |

### Logo requirements

- Build the logo entirely with HTML and CSS typography.
- Do not use a logo image, image URL, SVG, canvas, or external logo asset.
- Use the text `Café Noir` with a caramel-colored trailing dot.
- Place the tagline `COFFEE · CRAFT · CULTURE` below the shop name.
- Support light and dark backgrounds.
- Reuse the same logo component in the customer website and admin interface where appropriate.

### HTML

```html
<a href="index.html" class="brand-logo" aria-label="Café Noir home">
    <span class="brand-name">Café Noir<span class="brand-dot">.</span></span>
    <span class="brand-tagline">COFFEE · CRAFT · CULTURE</span>
</a>
```

### CSS

```css
.brand-logo {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    text-decoration: none;
    line-height: 1;
}

.brand-name {
    font-family: Georgia, serif;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -1.5px;
    color: #6F4E37;
}

.brand-dot {
    color: #C68B59;
}

.brand-tagline {
    margin-top: 6px;
    font-family: Arial, sans-serif;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 2.5px;
    color: #8B7563;
}
```

For dark backgrounds, add a modifier class:

```css
.brand-logo--dark .brand-name {
    color: #F5EBDD;
}

.brand-logo--dark .brand-tagline {
    color: #C5B4A3;
}
```

Use this CSS-only logo consistently. Do not create or request a logo image.

---

## 3. Technology Stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Frontend                            HTML5, CSS3, Vanilla JavaScript

  UI framework                        Bootstrap 5

  Backend                             Java 21 LTS, Spring Boot

  REST API                            Spring Web

  ORM                                 Spring Data JPA / Hibernate

  Database                            MySQL through Ampps locally

  Authentication                      Spring Security + JWT

  Password hashing                    BCrypt

  Validation                          Jakarta Bean Validation

  Exception handling                  `@RestControllerAdvice`

  API testing                         Postman

  Build tool                          Maven

  Version control                     Git and GitHub

  Deployment                          Static frontend hosting + Spring
                                      Boot hosting + managed MySQL
  -----------------------------------------------------------------------

### Frontend approach

Use **Bootstrap 5 + HTML + Vanilla JavaScript + Fetch API**. The
frontend is a separate project and communicates with the backend through
REST endpoints.

Do not use Thymeleaf. The backend should return JSON and should not
render the frontend pages.

------------------------------------------------------------------------

## 4. System Features

### A. Customer Website

-   Register and log in.
-   Browse available coffee products.
-   View product details.
-   Filter products by category.
-   Add products to a shopping cart.
-   Update cart quantities and remove items.
-   Place an order.
-   View personal order history.
-   View order details and order status.
-   View and update permitted profile information.

### B. Admin Dashboard

-   Admin login.
-   View dashboard statistics.
-   Manage categories (CRUD).
-   Manage products (CRUD).
-   View customer accounts.
-   View all orders.
-   Update order status.
-   View a simple sales summary.

### Roles and permissions

  Feature                       Admin     Customer   Guest
  --------------------------- ---------- ---------- -------
  Browse available products      Yes        Yes       Yes
  View categories                Yes        Yes       Yes
  Register                     Optional     Yes       Yes
  Login                          Yes        Yes       No
  Manage products                Yes         No       No
  Manage categories              Yes         No       No
  View all customers             Yes         No       No
  Place orders                    No        Yes       No
  View all orders                Yes         No       No
  View own orders                 No        Yes       No
  Update order status            Yes         No       No
  View admin dashboard           Yes         No       No

Use role-based authorization. A customer must never be able to access
admin endpoints or another customer's private order information.

------------------------------------------------------------------------

## 5. Database Design

**Database name:** `coffeeshop_db`

Use six main tables.

### 4.1 `users`

  Column       Type           Notes
  ------------ -------------- -----------------------------
  id           BIGINT         Primary key, auto increment
  full_name    VARCHAR(100)   Required
  email        VARCHAR(150)   Required, unique
  password     VARCHAR(255)   BCrypt hash
  phone        VARCHAR(20)    Optional
  role         VARCHAR(20)    `ADMIN` or `CUSTOMER`
  created_at   DATETIME       Registration timestamp

### 4.2 `categories`

  Column        Type           Notes
  ------------- -------------- ---------------------
  id            BIGINT         Primary key
  name          VARCHAR(100)   Required
  description   TEXT           Optional
  active        BOOLEAN        Category visibility

### 4.3 `products`

  Column        Type            Notes
  ------------- --------------- ------------------------
  id            BIGINT          Primary key
  name          VARCHAR(150)    Required
  description   TEXT            Optional
  price         DECIMAL(10,2)   Required, non-negative
  image_url     VARCHAR(255)    Optional
  category_id   BIGINT          Foreign key
  available     BOOLEAN         Product availability

### 4.4 `orders`

  Column           Type            Notes
  ---------------- --------------- -----------------------
  id               BIGINT          Primary key
  user_id          BIGINT          Foreign key to users
  total_amount     DECIMAL(10,2)   Calculated by backend
  status           VARCHAR(30)     Order status
  payment_method   VARCHAR(30)     `CASH`
  created_at       DATETIME        Order timestamp

### 4.5 `order_items`

  Column       Type            Notes
  ------------ --------------- ---------------------------
  id           BIGINT          Primary key
  order_id     BIGINT          Foreign key to orders
  product_id   BIGINT          Foreign key to products
  quantity     INT             Must be greater than zero
  unit_price   DECIMAL(10,2)   Price at purchase time
  subtotal     DECIMAL(10,2)   Quantity × unit price

### 4.6 `refresh_tokens`

Not required in the first version. Use short-lived JWT access tokens to
keep the implementation manageable.

### Entity relationships

-   One user can have many orders.
-   One category can contain many products.
-   One order contains one or more order items.
-   One product can appear in many order items.

### Database rules

-   Use Java `BigDecimal` for monetary values.
-   Hash passwords using BCrypt; never store plain-text passwords.
-   Calculate order totals on the backend using prices retrieved from
    the database. Never trust prices submitted by the browser.
-   Store `unit_price` in `order_items` so old order totals remain
    accurate after product prices change.
-   Use foreign keys, validation, and appropriate unique constraints.
-   Use transactions when creating orders and their order items.

------------------------------------------------------------------------

## 6. Repository and Folder Structure

Keep the frontend and backend separate, but place both in one GitHub
repository (a monorepo).

``` text
CoffeeShop/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/coffeeshop/
│   │       │       ├── config/
│   │       │       │   ├── SecurityConfig.java
│   │       │       │   └── CorsConfig.java
│   │       │       ├── controller/
│   │       │       │   ├── AuthController.java
│   │       │       │   ├── UserController.java
│   │       │       │   ├── CategoryController.java
│   │       │       │   ├── ProductController.java
│   │       │       │   ├── OrderController.java
│   │       │       │   └── DashboardController.java
│   │       │       ├── service/
│   │       │       ├── repository/
│   │       │       ├── entity/
│   │       │       ├── dto/
│   │       │       ├── exception/
│   │       │       │   ├── GlobalExceptionHandler.java
│   │       │       │   ├── ResourceNotFoundException.java
│   │       │       │   └── BadRequestException.java
│   │       │       ├── security/
│   │       │       │   ├── JwtService.java
│   │       │       │   ├── JwtAuthenticationFilter.java
│   │       │       │   └── CustomUserDetailsService.java
│   │       │       └── CoffeeShopApplication.java
│   │       └── resources/
│   │           └── application.properties
│   ├── pom.xml
│   └── README.md
│
├── frontend/
│   ├── index.html
│   ├── menu.html
│   ├── product-details.html
│   ├── login.html
│   ├── register.html
│   ├── cart.html
│   ├── orders.html
│   ├── profile.html
│   ├── admin/
│   │   ├── dashboard.html
│   │   ├── products.html
│   │   ├── categories.html
│   │   ├── customers.html
│   │   └── orders.html
│   └── assets/
│       ├── css/
│       ├── js/
│       └── images/
│
├── database/
│   └── coffeeshop_db.sql
│
├── postman/
│   └── CoffeeShop_API.postman_collection.json
│
├── .gitignore
└── README.md
```

### Backend package responsibilities

  Package        Responsibility
  -------------- ----------------------------------------------
  `entity`       Database entities
  `repository`   Database access through Spring Data JPA
  `service`      Business logic
  `controller`   REST API endpoints
  `dto`          Request and response objects
  `security`     JWT generation, validation, and user loading
  `exception`    Centralized API error handling
  `config`       Security and CORS configuration

Follow this flow:

`Controller → Service → Repository → MySQL`

Return DTOs from API endpoints rather than exposing JPA entities
directly.

------------------------------------------------------------------------

## 7. REST API Blueprint

**Base URL:** `http://localhost:8080/api`

All endpoints should be tested in Postman before frontend integration.

### 6.1 Authentication

  Method   Endpoint           Purpose                          Access
  -------- ------------------ -------------------------------- ---------------
  POST     `/auth/register`   Register customer                Public
  POST     `/auth/login`      Login                            Public
  GET      `/auth/me`         Get current authenticated user   Authenticated

Example login request:

``` json
{
  "email": "customer@gmail.com",
  "password": "123456"
}
```

Example login response:

``` json
{
  "message": "Login successful",
  "token": "JWT_ACCESS_TOKEN",
  "type": "Bearer",
  "user": {
    "id": 1,
    "fullName": "John",
    "email": "customer@gmail.com",
    "role": "CUSTOMER"
  }
}
```

### 6.2 User APIs

  -----------------------------------------------------------------------
  Method            Endpoint          Purpose           Access
  ----------------- ----------------- ----------------- -----------------
  GET               `/users`          List users        Admin

  GET               `/users/{id}`     Get user by ID    Admin or
                                                        authorized owner

  PUT               `/users/{id}`     Update permitted  Admin or
                                      user details      authorized owner

  DELETE            `/users/{id}`     Delete user       Admin
  -----------------------------------------------------------------------

Do not allow users to change their own role through profile updates.

### 6.3 Category APIs

  Method   Endpoint             Purpose                  Access
  -------- -------------------- ------------------------ --------
  POST     `/categories`        Create category          Admin
  GET      `/categories`        List active categories   Public
  GET      `/categories/{id}`   Get category             Public
  PUT      `/categories/{id}`   Update category          Admin
  DELETE   `/categories/{id}`   Delete category          Admin

### 6.4 Product APIs

  Method   Endpoint                    Purpose                   Access
  -------- --------------------------- ------------------------- --------
  POST     `/products`                 Create product            Admin
  GET      `/products`                 List available products   Public
  GET      `/products/{id}`            Get product details       Public
  PUT      `/products/{id}`            Update product            Admin
  DELETE   `/products/{id}`            Delete product            Admin
  GET      `/products/category/{id}`   Filter by category        Public

### 6.5 Order APIs

  -----------------------------------------------------------------------------
  Method            Endpoint                Purpose           Access
  ----------------- ----------------------- ----------------- -----------------
  POST              `/orders`               Create order      Customer

  GET               `/orders/my-orders`     View own orders   Customer

  GET               `/orders`               List all orders   Admin

  GET               `/orders/{id}`          Get order details Admin or order
                                                              owner

  PUT               `/orders/{id}/status`   Update order      Admin
                                            status            

  PUT               `/orders/{id}/cancel`   Cancel eligible   Order owner or
                                            order             Admin
  -----------------------------------------------------------------------------

Example create-order request:

``` json
{
  "items": [
    {
      "productId": 1,
      "quantity": 2
    },
    {
      "productId": 3,
      "quantity": 1
    }
  ],
  "paymentMethod": "CASH"
}
```

The backend must get the authenticated customer from the security
context, look up the requested products, validate availability and
quantities, calculate prices and totals, and save the order in a
transaction.

Suggested order statuses:

`PENDING → CONFIRMED → PREPARING → READY → COMPLETED`

Also support `CANCELLED` according to cancellation rules.

### 6.6 Dashboard APIs

  ----------------------------------------------------------------------------------
  Method            Endpoint                     Purpose           Access
  ----------------- ---------------------------- ----------------- -----------------
  GET               `/dashboard/summary`         Total sales,      Admin
                                                 orders,           
                                                 customers,        
                                                 products          

  GET               `/dashboard/recent-orders`   Recent orders     Admin
  ----------------------------------------------------------------------------------

------------------------------------------------------------------------

## 8. JWT Authentication and Security

### Authentication workflow

1.  Customer registers with name, email, and password.
2.  Backend validates the request and stores a BCrypt password hash.
3.  Customer logs in with email and password.
4.  Spring Security authenticates the credentials.
5.  Backend generates a signed JWT access token.
6.  Frontend sends the token with protected API requests.
7.  JWT filter validates the token and establishes the authenticated
    user.
8.  Spring Security checks roles and permissions before allowing access.

### JWT requirements

-   Use a secure signing secret.
-   Include user identity and role claims.
-   Set an expiration time.
-   Validate signature and expiration on each protected request.
-   Reject missing, invalid, or expired tokens.
-   Use role-based authorization for admin endpoints.
-   Never put passwords or other secrets inside JWT claims.
-   Never expose the signing secret to the frontend.

Example request header:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

For this school project, use a short-lived access token. For production,
prefer a secure HttpOnly cookie or another carefully designed
token-storage strategy rather than a long-lived token in localStorage.

### Important security rules

-   Public access: registration, login, product browsing, category
    browsing.
-   Customer access: own profile and own orders.
-   Admin access: product/category management, customer listing, all
    orders, dashboard.
-   Never trust a role, user ID, or product price supplied by the
    frontend.
-   Configure CORS to allow only the deployed frontend origin in
    production.
-   Store secrets and database credentials in environment variables.

------------------------------------------------------------------------

## 9. Exception Handling and Validation

Use `@RestControllerAdvice` to return consistent JSON error responses.

### Exceptions to handle

  Exception                           HTTP status Example
  --------------------------------- ------------- -----------------------------------
  ResourceNotFoundException                   404 Product does not exist
  BadRequestException                         400 Invalid order quantity
  MethodArgumentNotValidException             400 Request validation failed
  DuplicateResourceException                  409 Email already exists
  BadCredentialsException                     401 Incorrect login details
  AuthenticationException                     401 Missing or invalid authentication
  AccessDeniedException                       403 Customer attempts admin operation
  Unexpected exception                        500 Unexpected server error

Example error response:

``` json
{
  "timestamp": "2026-12-20T15:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Product not found with id: 10",
  "path": "/api/products/10"
}
```

Use Jakarta Validation annotations such as `@NotBlank`, `@Email`,
`@Size`, `@NotNull`, `@Positive`, and `@DecimalMin` where appropriate.

Never return stack traces, database credentials, JWT secrets, or
internal exception details to clients.

------------------------------------------------------------------------

## 10. Frontend Blueprint

Build the frontend independently with Bootstrap 5, HTML, CSS, and
Vanilla JavaScript.

### Customer pages

  Page                     Main content
  ------------------------ -------------------------------------------
  `index.html`             Homepage, hero section, featured products
  `menu.html`              Product menu and category filters
  `product-details.html`   Product information
  `login.html`             Customer login
  `register.html`          Customer registration
  `cart.html`              Cart items and order submission
  `orders.html`            Customer order history and status
  `profile.html`           Customer profile

### Admin pages

  Page                      Main content
  ------------------------- -------------------------------
  `admin/dashboard.html`    Sales and system summary
  `admin/products.html`     Product CRUD
  `admin/categories.html`   Category CRUD
  `admin/customers.html`    Customer list
  `admin/orders.html`       Order list and status updates

### Suggested visual direction

  Element        Value
  -------------- ----------------------------
  Primary        `#6F4E37` --- Coffee brown
  Secondary      `#F5EBDD` --- Cream
  Accent         `#C68B59` --- Caramel
  Background     `#FFFDF8`
  Heading font   Poppins
  Body font      Inter
  Framework      Bootstrap 5

Prioritize readable font sizes, responsive layouts, consistent spacing,
clear forms, loading states, validation messages, and success/error
notifications.

### Frontend and backend communication

The frontend uses the Fetch API to call the backend.

Example public product request:

``` javascript
async function loadProducts() {
    const response = await fetch("http://localhost:8080/api/products");

    if (!response.ok) {
        throw new Error("Failed to load products");
    }

    const products = await response.json();
    console.log(products);
}
```

Example protected request:

``` javascript
async function loadMyOrders(token) {
    const response = await fetch(
        "http://localhost:8080/api/orders/my-orders",
        {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Failed to load orders");
    }

    return await response.json();
}
```

Create a shared frontend API helper so the base URL and authorization
header do not need to be repeated throughout the application.

During local development, run the frontend through a local static
development server. Do not rely on opening HTML files directly with
`file://`.

------------------------------------------------------------------------

## 11. Local Development Setup

### Ampps MySQL

Verify your Ampps MySQL port and credentials. Expected local
configuration:

-   Host: `localhost`
-   Port: `3306` (verify in Ampps)
-   Username: `root`
-   Password: `mysql`
-   Database: `coffeeshop_db`

Create the database:

``` sql
CREATE DATABASE coffeeshop_db;
```

### Backend `application.properties`

``` properties
spring.application.name=coffeeshop
server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/coffeeshop_db
spring.datasource.username=root
spring.datasource.password=mysql

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

jwt.secret=${JWT_SECRET:your-development-secret-key-must-be-at-least-32-bytes}
jwt.expiration=3600000
```

The fallback JWT secret is for local development only. Set a strong
environment variable for deployment. Do not commit real secrets or
production passwords to GitHub.

For the first development phase, `ddl-auto=update` can help create
tables. For a more controlled production database, use schema migrations
or a reviewed SQL schema rather than relying on automatic schema
updates.

### Run backend

From the `backend` folder:

``` bash
mvn spring-boot:run
```

### Run frontend

Use the VS Code Live Server extension or another local static server to
serve the `frontend` folder.

### Local URLs

-   Backend: `http://localhost:8080`
-   API base: `http://localhost:8080/api`
-   Frontend: the local URL provided by your static development server.
-   MySQL: local Ampps MySQL service.

------------------------------------------------------------------------

## 12. Postman Testing Plan

Create a Postman collection named **CoffeeShop API**.

Suggested folders:

1.  Authentication
2.  Users
3.  Categories
4.  Products
5.  Orders
6.  Dashboard
7.  Error and Security Tests

Test the following:

-   Successful registration and login.
-   Duplicate email registration.
-   Incorrect login credentials.
-   Public product/category access.
-   Create, read, update, and delete products.
-   Create, read, update, and delete categories.
-   Missing or invalid JWT.
-   Expired or invalid JWT.
-   Customer attempting admin endpoints.
-   Customer attempting to access another customer's order.
-   Invalid product ID.
-   Zero or negative order quantity.
-   Unavailable product order.
-   Correct order total calculation.
-   Valid and invalid order status transitions.

Save the Postman collection in `postman/` and include example requests
and responses in the README.

------------------------------------------------------------------------

## 13. Four-Week Development Roadmap

**Target duration: 28 days**

### Week 1 --- Project Setup and Database

**Goal:** Create the backend foundation and working product/category
APIs.

-   [ ] Day 1: Finalize requirements, architecture, and GitHub
    repository.
-   [ ] Day 2: Generate Spring Boot project and add dependencies.
-   [ ] Day 3: Configure Ampps MySQL connection.
-   [ ] Day 4: Create entities and database relationships.
-   [ ] Day 5: Create repositories, DTOs, and service structure.
-   [ ] Day 6: Implement Category CRUD APIs.
-   [ ] Day 7: Implement Product CRUD APIs and test with Postman.

**Deliverable:** Working MySQL connection and tested Category/Product
APIs.

### Week 2 --- Authentication, JWT, and Exceptions

**Goal:** Secure the backend and handle errors consistently.

-   [ ] Day 8: Create User entity and repository.
-   [ ] Day 9: Implement customer registration and BCrypt.
-   [ ] Day 10: Implement login.
-   [ ] Day 11: Implement JWT generation and validation.
-   [ ] Day 12: Configure Spring Security and JWT filter.
-   [ ] Day 13: Implement ADMIN/CUSTOMER authorization.
-   [ ] Day 14: Implement Global Exception Handler and test security in
    Postman.

**Deliverable:** Secure REST API with JWT, role permissions, validation,
and exception handling.

### Week 3 --- Orders and Frontend Integration

**Goal:** Complete the main business functions and connect the frontend.

-   [ ] Day 15: Create Order and OrderItem entities.
-   [ ] Day 16: Implement order creation and customer order history.
-   [ ] Day 17: Implement admin order management and dashboard APIs.
-   [ ] Day 18: Build customer homepage and menu.
-   [ ] Day 19: Build login, registration, and cart pages.
-   [ ] Day 20: Build admin dashboard and CRUD pages.
-   [ ] Day 21: Connect frontend to REST APIs and JWT.

**Deliverable:** Functional customer website and admin dashboard
connected to the backend.

### Week 4 --- Testing, Fixes, and Deployment

**Goal:** Test the complete application and prepare final submission.

-   [ ] Day 22: Test all APIs using Postman.
-   [ ] Day 23: Test CRUD, authentication, authorization, and
    validation.
-   [ ] Day 24: Fix bugs and improve responsive design.
-   [ ] Day 25: Prepare production configuration and environment
    variables.
-   [ ] Day 26: Deploy Spring Boot backend and MySQL database.
-   [ ] Day 27: Deploy frontend and test production API integration.
-   [ ] Day 28: Complete README, screenshots, Postman collection, and
    final presentation.

**Deliverable:** Deployed application ready for final submission.

------------------------------------------------------------------------

## 14. Deployment Architecture

Deploy the frontend and backend separately.

  Component     Suggested option
  ------------- -----------------------------
  Frontend      Cloudflare Pages or Netlify
  Backend       Render or Railway
  Database      Managed MySQL provider
  Source code   GitHub
  API testing   Postman

Deployment flow:

``` text
Customer / Admin Browser
          |
          v
  Deployed Frontend
          |
          | HTTPS + JSON + JWT
          v
  Spring Boot REST API
          |
          v
  Spring Security / Services
          |
          v
  Production MySQL Database
```

### Deployment checklist

-   [ ] Push source code to GitHub.
-   [ ] Create production MySQL database.
-   [ ] Configure production environment variables.
-   [ ] Configure allowed frontend origin in CORS.
-   [ ] Build backend JAR using Maven.
-   [ ] Deploy Spring Boot backend.
-   [ ] Deploy frontend static files.
-   [ ] Configure frontend API base URL.
-   [ ] Test login and JWT authentication online.
-   [ ] Test CRUD operations and order placement.
-   [ ] Verify database persistence.
-   [ ] Record public frontend and API URLs.

Check the current pricing, free-tier availability, sleep behavior, and
database limits of hosting providers before choosing them. Ampps is for
local development, not production hosting.

------------------------------------------------------------------------

## 15. Final Submission Checklist

  Deliverable                     Required
  ------------------------------ ----------
  Separate frontend                 Yes
  Separate Spring Boot backend      Yes
  MySQL database                    Yes
  REST APIs                         Yes
  CRUD operations                   Yes
  JWT authentication                Yes
  Spring Security roles             Yes
  Global exception handling         Yes
  Request validation                Yes
  Postman collection                Yes
  GitHub repository                 Yes
  README documentation              Yes
  Deployment URL                    Yes
  Screenshots                       Yes

### Suggested README sections

1.  Project introduction
2.  Project objectives
3.  Technology stack
4.  Features and user roles
5.  Architecture diagram
6.  Database design / ERD
7.  Backend setup
8.  Frontend setup
9.  API documentation
10. Postman testing
11. Screenshots
12. Deployment URLs
13. Author information

------------------------------------------------------------------------

## 16. Development Rules

1.  Build one phase at a time.
2.  Explain implementations in beginner-friendly language.
3.  Provide complete code with exact file paths.
4.  Test backend APIs in Postman before frontend integration.
5.  Use DTOs rather than exposing entities directly.
6.  Follow Controller → Service → Repository architecture.
7.  Use proper HTTP status codes and validation.
8.  Keep the code simple enough to explain during the final
    presentation.
9.  Commit completed phases to GitHub.
10. Do not move to the next phase until the current phase works.
11. Keep frontend and backend independently runnable.
12. Keep all credentials and secrets out of GitHub.

------------------------------------------------------------------------

## 17. Final Project Configuration

  -----------------------------------------------------------------------
  Decision                            Selected approach
  ----------------------------------- -----------------------------------
  Project                             CoffeeShop Management System

  Duration                            4 weeks

  Frontend                            Bootstrap 5 + HTML + CSS + Vanilla
                                      JavaScript

  Frontend architecture               Separate project

  Backend                             Java 21 + Spring Boot REST API

  Backend architecture                Controller / Service / Repository

  Database                            MySQL through Ampps locally

  Authentication                      Spring Security + JWT

  Password hashing                    BCrypt

  Exception handling                  Global Exception Handler

  API testing                         Postman

  Repository                          One GitHub repository with separate
                                      `frontend/` and `backend/` folders

  Deployment                          Separate frontend and backend with
                                      managed MySQL
  -----------------------------------------------------------------------

**Final recommendation:** Keep the frontend and backend separate in one
GitHub repository. This is a clean, professional, and manageable
architecture for a four-week Backend Course final project.
