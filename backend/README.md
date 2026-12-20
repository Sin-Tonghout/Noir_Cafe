# Café Noir — Backend API

RESTful backend for the Café Noir Coffee Shop Management System built with **Java 21**, **Spring Boot**, **Spring Security + JWT**, **Spring Data JPA**, and **MySQL**.

## Architecture Flow
```text
Controller -> Service -> Repository -> MySQL
```
- Return **DTOs** from API endpoints instead of exposing JPA entities directly.
- Never commit real secrets, JWT keys, or production database passwords to GitHub.

## Local Ampps MySQL Configuration
Verify your Ampps MySQL port and credentials before starting the app:
- **Host:** `localhost`
- **Port:** `3306`
- **Username:** `root`
- **Password:** `mysql`
- **Database:** `coffeeshop_db`

Create the database using `../database/coffeeshop_db.sql` before running migrations/startup.

## Run Locally
*(Available after Day 2 Spring Boot setup)*

```bash
mvn spring-boot:run
```

## Local URLs
- Backend: `http://localhost:8080`
- API base: `http://localhost:8080/api`