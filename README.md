# 📁 my-FileShare

A full-stack file sharing application built with **Spring Boot** (Backend) and **React + Vite** (Frontend).

---

## 🗂️ Project Structure

```
my-FileShare/
├── Backend/
│   └── cloudshareapi/        # Spring Boot REST API
└── Frontend/
    └── CLAUDE_SHARE/         # React + Vite Web App
```

---

## 🛠️ Tech Stack

| Layer     | Technology        |
|-----------|-------------------|
| Frontend  | React + Vite      |
| Backend   | Spring Boot (Java)|

---

## 🚀 Getting Started

### Backend (Spring Boot)

```bash
cd Backend/cloudshareapi
./mvnw spring-boot:run
```

> Backend runs on: `http://localhost:8080`

### Frontend (React + Vite)

```bash
cd Frontend/CLAUDE_SHARE
npm install
npm run dev
```

> Frontend runs on: `http://localhost:5173`

---

## ⚙️ Environment Variables

### Frontend
Create a `.env` file inside `Frontend/CLAUDE_SHARE/`:
```env
VITE_API_URL=http://localhost:8080
```

### Backend
Update `application.properties` inside `Backend/cloudshareapi/src/main/resources/`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/yourdb
spring.datasource.username=youruser
spring.datasource.password=yourpassword
```

> ⚠️ Never push `.env` or `application.properties` with real credentials to GitHub!

---

## 📦 Build for Production

### Frontend
```bash
cd Frontend/CLAUDE_SHARE
npm run build
```

### Backend
```bash
cd Backend/cloudshareapi
./mvnw clean package
```

---

## 👤 Author

**pranav0911pawale** — [GitHub](https://github.com/pranav0911pawale)
