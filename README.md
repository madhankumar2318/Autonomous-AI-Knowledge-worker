# 🤖 Autonomous AI Knowledge Worker

An all-in-one **AI Knowledge Worker** web application that brings together **live world news**, **real-time stock market tracking**, **document Q&A**, and an **autonomous AI assistant** in one clean, dark-themed workspace.

Built with **Next.js 15 (React / TypeScript)** on the frontend and **Spring Boot 3 (Java 17)** on the backend.

---

## ✨ Key Features

- **💬 Autonomous AI Assistant**
  - Dual-model support: **Groq (Ultra-Fast)** and **Google Gemini 2.5**.
  - Streams answers in real time with **Markdown**, **code blocks**, and **LaTeX math** formatting.
  - Supports **voice input (Speech-to-Text)**, **multi-thread chat history**, and a **Jump to Latest** button.
- **📰 Live News Feed**
  - Real-time headlines across **World, Business, Technology, Science, Health, Sports, and Entertainment**.
  - Topic search, instant category filtering, and mobile-friendly horizontal swipeable tabs.
- **📈 Stock Market Tracker**
  - Live stock prices, percentage changes, interactive charts, and sector filtering.
- **📁 Document Workspace & AI Search**
  - Upload **PDF, DOCX, XLSX, CSV, TXT, and JSON** files.
  - Preview documents, edit text/tables, and ask the AI questions about your uploaded files.
- **🔐 User Profile & Security**
  - Secure login/registration with **JWT authentication**, **BCrypt password hashing**, and **CSRF protection**.
  - Profile photo upload with an interactive **cropper**, device session management, and customizable preferences.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Backend** | Java 17 LTS, Spring Boot 3.3.4, Spring Security 6, Spring WebSocket |
| **AI & Search** | Groq API, Google Gemini 2.5, SerpApi, Custom Tool Calling |
| **Database** | Spring Data JPA / Hibernate (PostgreSQL / H2) |

---

## 📁 Project Structure

```text
├── backend/                 # Spring Boot 3 (Java 17) API Server
│   ├── src/main/java/com/knowledge/worker/
│   │   ├── config/          # Security, JWT, CORS, WebSocket & DB setup
│   │   ├── controller/      # REST API endpoints (Auth, Chat, News, Stock, Upload)
│   │   ├── service/         # AI Agent, RAG engine, Market & News services
│   │   ├── entity/          # Database models
│   │   └── repository/      # JPA repositories
│   └── pom.xml
│
└── frontend/                # Next.js 15 (React / TypeScript) App
    ├── app/
    │   ├── components/      # UI components (Chat, News, Stocks, Files, Profile)
    │   ├── hooks/           # Custom hooks (useChatStream, useSpeechRecognition)
    │   ├── lib/             # Helpers, store, and security utilities
    │   └── config.ts        # API base URL configuration
    └── package.json
```

---

## 🚀 Quick Start

### 1. Run the Backend (Java 17+ & Maven)
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8080`.

### 2. Run the Frontend (Node.js 18+)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 🔑 Environment Variables

Create `backend/.env` (never commit `.env` files to Git):
```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
SERPAPI_KEY=your_serpapi_key
DATABASE_URL=postgresql://user:password@host:5432/dbname
```
