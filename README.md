
# SuDu AI – Production Order Dashboard

## 1. Project Overview

SuDu AI Production Order Dashboard is a web-based application designed to help production teams manage and monitor production orders efficiently.

The application allows users to create production orders, view order details, update order statuses, and monitor production progress through a dashboard with visual analytics.

It also includes automated, rule-based priority classification to help identify orders that may require attention.

## 2. Key Features

- Secure user login and authentication using JWT.
- Create and manage production orders.
- View all production orders in a dashboard.
- Update order status:
  - Pending
  - In Progress
  - Completed
- Automatic priority classification:
  - High
  - Medium
  - Low
- Production analytics chart showing order status distribution.
- Input validation and error handling.
- SQLite database for persistent storage.
- Backend API automated tests using Jest and Supertest.

## 3. Technology Stack

### Frontend
- Vue 3
- Vite
- Pinia
- Chart.js
- vue-chartjs

### Backend
- Node.js
- Express.js
- SQLite using sql.js
- JSON Web Token (JWT)
- bcryptjs

### Testing
- Jest
- Supertest

## 4. Project Structure

```text
SuDuAI-ProductionDashboard/
│
├── backend/
│   ├── app.js
│   ├── auth.js
│   ├── database.js
│   ├── index.js
│   └── index.test.js
│
├── frontend/
│   ├── src/
│   │   ├── stores/
│   │   │   └── orderStore.js
│   │   ├── App.vue
│   │   └── ProductionChart.vue
│   └── package.json
│
└── README.md
```

## 5. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git (optional)

### Step 1: Clone the repository

```bash
git clone https://github.com/thiruramya89-art/SuDuAI-ProductionDashboard.git
cd SuDuAI-ProductionDashboard
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure JWT secret

Set a JWT secret before starting the backend.

PowerShell:

```powershell
$env:JWT_SECRET="replace-with-a-strong-secret"
```

Use a strong, private secret in your local environment. Never commit real secrets to GitHub.

### Step 4: Start the backend

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

### Step 5: Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

`http://localhost:5173`

## 6. API Endpoints

All order endpoints require a valid JWT authentication token in normal application use.

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/orders | Retrieve all orders |
| POST | /api/orders | Create a production order |
| PATCH | /api/orders/:id | Update order status |

### Example: Create an Order

```json
{
  "productName": "Laptop",
  "quantity": 50,
  "dueDate": "2026-12-20"
}
```

### Example: Update Order Status

```json
{
  "status": "In Progress"
}
```

## 7. Priority Classification

The application uses a rule-based priority calculation based on order quantity, due date, and order status.

| Condition | Priority |
|---|---|
| Completed order | Low |
| Due within 2 days or quantity >= 100 | High |
| Due within 7 days or quantity >= 50 | Medium |
| Other orders | Low |

This is a rule-based automation feature, not a trained machine-learning model.

## 8. Automated Testing

The backend API is tested using Jest and Supertest.

Run the tests from the backend directory:

```bash
npm test
```

The test suite covers:

- Retrieving production orders.
- Creating production orders.
- Validating order quantities.
- Updating order status.
- Rejecting invalid status values.
- Handling missing orders.
- Validating product names.
- Validating due dates.
- Returning calculated priority.
- Handling unknown API endpoints.
- Rejecting malformed JSON.

## 9. Assumptions and Design Decisions

- SQLite was selected for simplicity and ease of running the prototype locally.
- Each production order has a product name, quantity, status, and due date.
- New orders are assigned the Pending status.
- Only the defined order statuses are accepted.
- Priority is calculated using predefined business rules.
- JWT authentication protects the order management APIs.

## 10. Scalability and Future Improvements

The current application uses a modular frontend and backend architecture.

For a larger production environment, the system could be extended through:

- Migration to PostgreSQL or another production-grade database.
- Separating authentication, order management, and analytics into independent microservices.
- Adding role-based access control.
- Introducing Docker-based deployment.
- Implementing automated CI/CD pipelines.
- Adding real-time production notifications.
- Integrating machine-learning models for demand forecasting and advanced priority prediction.

These are proposed future improvements and are not claimed as implemented features.

## 11. Business Value

The dashboard centralizes production order information and makes it easier for teams to monitor pending, in-progress, and completed work.

Automated priority classification helps teams identify urgent orders and focus attention where it is needed.

The solution provides a foundation for reducing repetitive manual monitoring. Achieving a target such as automating 80% of routine operations would require further workflow integrations, operational validation, and measurement.

## 12. Author

Developed as a functional production order management prototype demonstrating frontend development, REST API design, database integration, authentication, automated testing, and production analytics.
