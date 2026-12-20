Write-ProjectFile "README.md" @'
# Café Noir — Coffee Shop Management System

**COFFEE · CRAFT · CULTURE**

## 1. Project Introduction
Café Noir is a full-stack Coffee Shop Management System built as a Final Backend Course Project over a 4-week schedule. The frontend and backend are separate projects inside one GitHub monorepo.

## 2. Project Objectives
- Build a separate frontend and backend.
- Develop RESTful APIs using Java 21 and Spring Boot.
- Connect Spring Boot to a local MySQL database through Ampps.
- Implement authentication and authorization using Spring Security and JWT.
- Implement centralized exception handling (`@RestControllerAdvice`) and request validation.
- Test APIs independently using Postman.
- Integrate the frontend with the backend through HTTP requests and JSON.
- Deploy the application with a static frontend host, Spring Boot host, and managed MySQL.

## 3. Technology Stack
| Area | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 |
| Backend | Java 21 LTS, Spring Boot (Spring Web) |
| ORM | Spring Data JPA / Hibernate |
| Database | MySQL (local via Ampps) |
| Security | Spring Security + JWT + BCrypt |
| Validation & Errors | Jakarta Bean Validation, `@RestControllerAdvice` |
| API Testing | Postman |
| Build Tool | Maven |
| Version Control | Git and GitHub |

## 4. Features and User Roles
- **Guest:** Browse available products and categories, register, log in.
- **Customer:** Manage cart, place cash-at-shop orders, view personal order history/status, update permitted profile details.
- **Admin:** Manage categories and products (CRUD), view customers, manage all orders and update order status, view dashboard statistics and sales summary.

*Out of scope for v1:* Online payment, delivery tracking, loyalty points, multiple branches, and advanced inventory management.

## 5. Architecture Diagram
```text
Customer / Admin Browser
          |
          v
  Frontend (HTML/CSS/JS + Bootstrap 5)
          |
          | HTTPS/HTTP + JSON + JWT
          v
  Backend (Spring Boot REST API: Controller -> Service -> Repository)
          |
          v
  MySQL Database (coffeeshop_db)
```

## 6. Database Design / ERD
- **Database name:** `coffeeshop_db`
- Schema script: `database/coffeeshop_db.sql`
- Tables and ERD diagram will be updated as entities are implemented in Weeks 1–3 (`users`, plus category, product, and order tables).

## 7. Backend Setup
See [`backend/README.md`](backend/README.md) for full backend setup and run instructions.

```bash
cd backend
mvn spring-boot:run
```

Local backend URL: `http://localhost:8080`
API base URL: `http://localhost:8080/api`

## 8. Frontend Setup
Run the `frontend/` folder using VS Code Live Server or another local static server (do not open HTML files directly via `file://`).

## 9. API Documentation
Base URL: `http://localhost:8080/api`

Full endpoint examples (Auth, Users, Categories, Products, Orders, Dashboard) will be documented here as each phase is implemented.

## 10. Postman Testing
Import `postman/CoffeeShop_API.postman_collection.json` into Postman. Collection name: **CoffeeShop API**.

## 11. Screenshots
*To be added during Week 4.*

## 12. Deployment URLs
- **Frontend:** *TBD (Cloudflare Pages or Netlify)*
- **Backend API:** *TBD (Render or Railway)*
- **Database:** *TBD (Managed MySQL provider)*

## 13. Author Information
- **Course:** Final Backend Course Project
- **Author:** *Add your name*
- **GitHub:** https://github.com/Sin-Tonghout/Noir_Cafe
'@