# 📚 Quiz App Platform

A professional, full-stack Quiz Application built with **Vue 3** and **Node.js**. This platform allows users to take timed quizzes, track their performance, and view detailed analytics. It includes a comprehensive Admin Dashboard for managing quizzes, users, and content.

![Project Banner](placeholder-banner.png)

## 🚀 Features

### 🎨 Frontend (User Experience)
*   **Modern UI/UX**: Built with **Vue 3** and **Headless UI**, focusing on accessibility and responsiveness.
*   **Dynamic Quiz Engine**:
    *   Timed quizzes with auto-submit functionality.
    *   Real-time progress tracking.
    *   Support for multiple question types (Multiple Choice).
*   **User Dashboard**:
    *   Personalized performance analytics using **Chart.js**.
    *   History of taken quizzes with detailed result breakdown.
    *   Profile management (Dark mode toggle, Language preferences).
*   **Authentication**: Secure Login and Registration system.

### 🛠 Backend (API & Logic)
*   **RESTful API**: Robust Express.js architecture with organized routing.
*   **Security First**:
    *   **JWT Authentication**: Secure stateless authentication.
    *   **Rate Limiting**: Protection against abuse.
    *   **Helmet**: Secure HTTP headers.
    *   **Data Validation**: Strict input validation using `express-validator`.
*   **Database**:
    *   **MySQL**: Relational data model for data integrity.
    *   **Optimized Queries**: Uses Indexes and Views (`quiz_stats`, `user_stats`) for high performance.
    *   **Connection Pooling**: Efficient database connection management.

### 👑 Admin Capabilities
*   **Dashboard**: Overview of platform usage (Total users, active quizzes).
*   **Content Management**: Create, edit, and delete quizzes, questions, and options.
*   **User Management**: View and manage user roles and permissions.

---

## 🏗 Tech Stack

### Frontend Directory (`/frontend`)
*   **Framework**: Vue 3 (Composition API)
*   **Build Tool**: Vite
*   **State Management**: Pinia
*   **Routing**: Vue Router 4
*   **HTTP Client**: Axios
*   **UI Components**: Headless UI, Heroicons
*   **Charts**: Chart.js, vue-chartjs

### Backend Directory (`/backend`)
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: MySQL (using `mysql2` driver)
*   **Authentication**: JSON Web Tokens (JWT), bcryptjs
*   **Logging**: Morgan
*   **Security**: Helmet, CORS, Express Rate Limit

---

## 🏛 Architecture

The application follows a standard **Client-Server** architecture:

1.  **Client**: The Vue.js Single Page Application (SPA) runs in the browser. It communicates with the backend via REST API calls.
2.  **Server**: The Node.js/Express server handles business logic, authentication, and database operations.
3.  **Database**: MySQL stores all persistent data including users, quizzes, and results.

### Database Schema
The database consists of the following core tables:
*   `users`: Stores user credentials and profile settings.
*   `quizzes`: specific details (title, time limit, category).
*   `questions`: Linked to quizzes.
*   `options`: Multiple choices for each question.
*   `results`: Stores user attempts, scores, and detailed answers (JSON).

---

## 💾 Installation & Setup

### Prerequisites
*   **Node.js** (v16+)
*   **MySQL Server** running locally or remotely.

### 1. Clone the Repository
```bash
git clone https://github.com/its-ali-hadi/quiz-app.git
cd quiz-app
```

### 2. Install Dependencies
You need to install dependencies for both frontend and backend.
```bash
# Install Frontend dependencies
cd frontend
npm install

# Install Backend dependencies
cd ../backend
npm install
```

### 3. Database Configuration
Create a `.env` file in the `backend` directory based on the following template:

```env
# Server Configuration
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=quiz_app

# Security
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=24h

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

*Note: The application will automatically attempt to initialize the database tables on the first run.*

---

## ▶️ How to Run

The explicit way to run the full stack application is to start the development server from the **frontend** directory, which is configured to run both services concurrently.

```bash
cd frontend
npm run dev
```

*   **Frontend**: `http://localhost:5173`
*   **Backend API**: `http://localhost:3000`

### Accessing Admin
To access admin features, you can use the seeded admin account (created on DB init in `schema.sql`):
*   **Email**: `admin@quizapp.com`
*   **Password**: `admin123` (Note: Ensure the hash in `schema.sql` matches this, or create a new user and update the role in DB).

---

## 📡 API Endpoints

### Auth (`/api/auth`)
*   `POST /register`: Register a new user.
*   `POST /login`: Authenticate user and get Token.
*   `GET /me`: Get current user profile.

### Quizzes (`/api/quizzes`)
*   `GET /`: List all active quizzes.
*   `GET /:id`: Get specific quiz details.
*   `POST /`: Create a quiz (Admin only).

### Results (`/api/results`)
*   `POST /submit`: Submit quiz answers.
*   `GET /my-results`: Get history of logged-in user.
*   `GET /leaderboard`: Get top performers.

### Admin (`/api/admin`)
*   `GET /stats`: System-wide statistics.
*   `GET /users`: Manage users.

---

## 📸 Screenshots

| Login Page | Quiz Interface |
|:---:|:---:|
| ![soon...](placeholder-login.png) | ![soon...](placeholder-quiz.png) |

| Dashboard | Results Analysis |
|:---:|:---:|
| ![soon...](placeholder-dashboard.png) | ![soon...](placeholder-results.png) |

---

## 🛡 Performance, Security & Scaling

*   **Performance**: The app uses `mysql2` connection pooling to handle multiple concurrent database requests efficiently. Static assets are served via Vite for optimal loading speed.
*   **Security**:
    *   Passwords are never stored in plain text (bcrypt hashing).
    *   All API routes are protected against Brute Force attacks via Rate Limiting.
    *   Strict CORS policy prevents unauthorized domain access.
*   **Scaling**: The architecture is stateless (JWT based), making it easy to scale horizontally by adding more server instances behind a load balancer.

---

## 🤝 Contributing

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.
