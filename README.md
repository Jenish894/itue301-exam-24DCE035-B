# MedCare Plus — Hospital Appointment System

**Course Code**: ITUE301 — Advanced Web Development Frameworks  
**Examination**: Open-Book Practical Examination (SET A)  
**Student Roll No**: 24DCE035  
**Batch**: B  
**GitHub Repository**: https://github.com/Jenish894/itue301-exam-24DCE035-B  
**Tech Stack**: React + Express.js + MongoDB (Mongoose)

---

## 1. Project Overview

**MedCare Plus** is a full-stack Hospital Appointment System designed to streamline patient consultations, doctor schedule management, and visit status tracking.

### Features & Task Implementation:
- **Task 1 (React Component Architecture)**: Reusable `AppointmentCard` component with props (`patientName`, `doctorName`, `date`, `timeSlot`, `status`) and dynamic status styling (`confirmed`, `pending`, `cancelled`).
- **Task 2 (React Routing & State Management)**: React Router client-side navigation (`/`, `/doctors`, `/booking`), interactive booking form with `useState` and live reactive preview.
- **Task 3 (Express REST API & Middleware)**: REST endpoints (`/api/v1/appointments`, `/api/v1/doctors`), global custom `requestLogger` (`[METHOD] [PATH] [TIMESTAMP]`), and global error handler returning structured JSON responses.
- **Task 4 (REST API Consumption in React)**: Asynchronous doctor directory retrieval using `useEffect` with `loading`, `error`, and `data` states.
- **Task 5 (MongoDB + Mongoose Schemas & Validation)**: Mongoose schemas (`Patient`, `Doctor`, `Appointment`) with data validations, enums, object references, and error response handling.

---

## 2. Directory Structure

```
itue301-exam-[roll-number]-[batch]/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── AppointmentCard.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   └── BookingPage.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── models/
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   └── errorHandler.js
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 3. Required Environment Variables

Create a `.env` file inside the `backend/` directory (or use `.env.example` as a template):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hospital_db
NODE_ENV=development
```

| Variable | Description | Default Value |
| :--- | :--- | :--- |
| `PORT` | Port on which the Express server listens | `5000` |
| `MONGO_URI` | MongoDB connection URI string | `mongodb://127.0.0.1:27017/hospital_db` |
| `NODE_ENV` | Application environment | `development` |

---

## 4. MongoDB Setup

1. **Local MongoDB**: Ensure MongoDB service is installed and running locally:
   ```powershell
   # Windows PowerShell
   net start MongoDB
   ```
   Or connect using MongoDB Compass at `mongodb://127.0.0.1:27017`.

2. **MongoDB Atlas (Cloud)**:
   Set `MONGO_URI` in `backend/.env` to your cloud connection string:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/hospital_db?retryWrites=true&w=majority
   ```

3. **Seed Initial Data (Optional)**:
   ```bash
   cd backend
   npm run seed
   ```

---

## 5. Backend Setup & Run Instructions

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start the server (as per requirement: node server.js or npm start)
node server.js
# OR
npm start
```
The backend will be available at `http://localhost:5000`.

---

## 6. Frontend Setup & Run Instructions

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
The frontend will be available at `http://localhost:3000`.

---

## 7. API Endpoints Reference & Testing

### Endpoints:
- `GET /api/v1/doctors`: Returns all doctors (`200 OK`)
- `GET /api/v1/appointments`: Returns all appointments with populated details (`200 OK`)
- `POST /api/v1/appointments`: Creates a new appointment (`201 Created`)
- `POST /api/v1/patients`: Creates a new patient record (`201 Created`)
- `POST /api/v1/demo/validation-test`: Demonstrates schema validation failures (`400 Bad Request`)

### Sample cURL / Postman Commands:

#### 1. Fetch All Doctors:
```bash
curl -X GET http://localhost:5000/api/v1/doctors
```

#### 2. Book an Appointment:
```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "Anil Kapoor",
    "doctorName": "Dr. Rajesh Sharma",
    "date": "2026-08-25",
    "timeSlot": "10:00 AM - 10:30 AM",
    "status": "pending",
    "reason": "Cardiology consultation"
  }'
```

#### 3. Test Validation Failure (Task 5 Demonstration):
```bash
curl -X POST http://localhost:5000/api/v1/demo/validation-test \
  -H "Content-Type: application/json" \
  -d '{"type": "invalid_blood_group"}'
```
**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    "Z+ is not a valid blood group. Allowed: A+, A-, B+, B-, AB+, AB-, O+, O-"
  ],
  "statusCode": 400
}
```
