# Café Noir — Backend API

Spring Boot REST API built with **Java 21**, **Spring Data JPA**, **Validation**, and **MySQL** (created via VS Code Spring Initializr with Maven Wrapper).

## Architecture Flow
```text
Controller -> Service -> Repository -> MySQL
```

## Run Locally (no global Maven required)
```powershell
.\mvnw.cmd spring-boot:run
```

## Local Ampps MySQL
- Host: `localhost`
- Port: `3306` (verify in Ampps)
- Username: `root`
- Password: `mysql`
- Database: `coffeeshop_db`

## Local URLs
- Backend: `http://localhost:8080`
- API base: `http://localhost:8080/api`