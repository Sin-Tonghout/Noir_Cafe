# Café Noir — Coffee Shop Management System

## 1. Project Introduction
Café Noir is a full-stack Coffee Shop Management System built as a Final Backend Course Project over 4 weeks. Frontend and backend are separate projects in one GitHub repository.

## 2. Project Objectives
- Separate frontend and backend architecture
- RESTful APIs built with Java 21 and Spring Boot
- Local MySQL database through Ampps
- Authentication & authorization with Spring Security + JWT + BCrypt
- Centralized exception handling (`@RestControllerAdvice`) and validation
- API testing with Postman before frontend integration
- Cloud deployment (static frontend + Spring Boot backend + managed MySQL)

## 3. Technology Stack
| Area | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 |
| Backend | Java 21 LTS, Spring Boot (Spring Web) |
| ORM | Spring Data JPA / Hibernate |
| Database | MySQL (local via Ampps) |
| Security | Spring Security + JWT + BCrypt (Week 2) |
| Validation & Errors | Jakarta Bean Validation, `@RestControllerAdvice` |
| API Testing | Postman |
| Build Tool | Maven Wrapper (`mvnw.cmd`) |
| Version Control | Git and GitHub |

## 4. Features and User Roles
- **Guest:** Browse available products and categories, register, log in.
- **Customer:** Manage cart, place cash orders, view own orders and status, update permitted profile details.
- **Admin:** Manage categories and products (CRUD), view customers, manage all orders/status, view dashboard summary.

## 5. Architecture Diagram
```text
Customer / Admin Browser
          |
          v
  Frontend (HTML/CSS/JS + Bootstrap 5)
          |
          | HTTP/HTTPS + JSON + JWT
          v
  Backend (Spring Boot REST API: Controller -> Service -> Repository)
          |
          v
  MySQL Database (coffeeshop_db)
```

## 6. Database Design / ERD
- Database name: `coffeeshop_db`
- Schema script: `database/coffeeshop_db.sql`
- Tables implemented across Weeks 1–3: `users`, `categories`, `products`, `orders`, `order_items`.

## 7. Backend Setup
See [`backend/README.md`](backend/README.md).
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

## 8. Frontend Setup
Serve the `frontend/` folder with VS Code Live Server (do not open HTML files via `file://`).

## 9. API Documentation
Base URL: `http://localhost:8080/api`
*(Updated as each module is built.)*

## 10. Postman Testing
Import `postman/CoffeeShop_API.postman_collection.json` into Postman.

## 11. Screenshots
*To be added in Week 4.*

## 12. Deployment URLs
- **Frontend:** *TBD*
- **Backend API:** *TBD*
- **Database:** *TBD*

## 13. Author Information
- **Course:** Final Backend Course Project
- **Author:** *Add your name*
- **GitHub:** https://github.com/Sin-Tonghout/Noir_Cafe