# MediConnect – Healthcare Appointment Management Platform

MediConnect is a web-based healthcare appointment management platform that connects patients, doctors, and administrators through a centralized system. It provides an organized way to search for doctors, book appointments, manage schedules, and access role-specific dashboards.

## 🌐 Live Demo

**Frontend:** https://mediconnect-frontend-mu.vercel.app

**Backend API:** https://mediconnect-backend-iota.vercel.app

## 📌 Project Overview

MediConnect is designed to simplify healthcare appointment management through a user-friendly interface and role-based access control.

The platform supports three different user roles:

- **Patient:** Search for doctors, book appointments, manage appointments, and view personal information.
- **Doctor:** Manage availability, view appointments, and handle appointment requests.
- **Admin:** Manage users, roles, and platform activities.

## ✨ Key Features

- User registration and login
- JWT-based authentication
- Role-based authorization
- Separate dashboards for Patient, Doctor, and Admin
- Doctor search and appointment booking
- Appointment management
- Doctor availability management
- Payment workflow with SSLCommerz Sandbox integration
- Demo payment option (no real money charged)
- Protected routes and role-based access
- Responsive user interface
- Backend API integration

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React.js | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Vercel | Frontend deployment |

## 📂 Project Structure

```text
MediConnect-Frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── appointments/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── register/
│   │   └── ...
│   │
│   ├── components/
│   └── ...
│
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nawrin30/MediConnect-Frontend.git
```

### 2. Navigate to the Project Folder

```bash
cd MediConnect-Frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Configure the frontend API base URL using the environment variable name and format already used in the project.

Do not commit private credentials or secret keys.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 🚀 Build for Production

```bash
npm run build
```

## 🔐 Authentication & Authorization

MediConnect uses JWT-based authentication to verify user identity.

Role-based authorization ensures that users can access only the features permitted for their assigned roles.

The three supported roles are:

- PATIENT
- DOCTOR
- ADMIN

## 💳 Payment Integration

The application includes an SSLCommerz Sandbox payment workflow for testing appointment payments.

A separate demo payment option is available for demonstration purposes. Demo transactions do not charge real money and are identified separately from real payment transactions.

## 👩‍💻 Developer

**Name:** Nawrin Tabassum

**GitHub:** https://github.com/nawrin30

**LinkedIn:** https://www.linkedin.com/in/nawrin-tarannum/

## 📄 License

This project was developed for educational and academic purposes.

---

**MediConnect – Connecting Patients with Better Healthcare.**