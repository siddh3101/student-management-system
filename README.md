# Student Management System - React Web Application

A single-page React web application developed for the **Internal & External Practical Examination (50 Marks)**. Built using **React 18**, **Vite**, **React Router v6**, and modern client-side **LocalStorage** persistence.

---

## 👤 Project Information
* **Subject / Lab**: Web Development Practical Examination
* **Project Type**: Individual Project (Solo)
* **Developed By**: Siddh Barot
* **Live Website**: https://edumanage-student-portal.netlify.app
* **Total Pages**: Exactly 5 Pages
* **Total Marks**: 50 / 50 Marks

---

## 📋 Evaluation Rubric Alignment (50 Marks Breakdown)

### 🔹 Section 1: Authentication & Validation (20 Marks)
- **User Registration (`/register`)**:
  - Full Name, Email, 10-digit Indian Mobile Number (`^[6-9]\d{9}$`), Password, and Confirm Password.
  - Client-side password hashing using the native browser **Web Crypto API (SHA-256)**.
- **User Login (`/login`)**:
  - Validates credentials against registered users in `LocalStorage`.
  - Session management supporting **"Remember Me"** (`localStorage` vs `sessionStorage`).
  - Protected route wrapper (`<ProtectedRoute />`) that redirects unauthenticated users to `/login`.
  - **Quick Demo Fill Button**: One-click test login for examiners (`admin@college.edu` / `Password@123`).
- **Form Validation & UI Design**:
  - Real-time field validation with dynamic border highlights (`.has-error`) and descriptive error messages.
  - Responsive, modern card design with clean typography and custom icons via `lucide-react`.

### 🔹 Section 2: Registration with Dynamic Image (15 Marks)
- **Student Registration Form (`/students/add`)**:
  - Required fields: Full Name, 10-digit Mobile Number, Email Address, 6-digit Pincode (`^[1-9]\d{5}$`), Date of Birth (validated against future dates), Gender, Address, and Profile Image.
- **Dynamic Profile Image**:
  - **Live Image Preview**: Circular preview window immediately renders the chosen profile photo using `FileReader`.
  - **Validation**: Restricts input to valid formats (`.jpg`, `.jpeg`, `.png`, `.webp`) and enforces max size (< 2 MB).
  - **HTML5 Canvas Compression**: Scales images to 300px JPEG Base64 to ensure persistent storage without exceeding browser quota limits (~5 MB).

### 🔹 Section 3: Dynamic CRUD Operations (15 Marks)
- **Create**: Add new student via `/students/add`.
- **Read**: Dynamic data table at `/students` with live search filtering across Name, Mobile, and Pincode.
- **Update**: Edit student details and update image at `/students/edit/:id` (pre-populates existing data).
- **Delete**: Remove student with safety confirmation modal to prevent accidental loss.
- **View Modal**: Full-screen modal lightbox displaying detailed student profile and high-resolution photo.
- **Data Table Columns**: Strictly includes **Profile Image**, **Student Name**, **Mobile Number**, **Pincode**, **Email**, and **Actions**.
- **Data Persistence**: Managed completely inside `localStorage` under `sms_students`.

---

## 📍 5-Page Application Structure

| # | Page Route | Page Component | Key Functionality |
|---|---|---|---|
| **1** | `/register` | `Register.jsx` | User Registration, real-time validation, SHA-256 password hashing |
| **2** | `/login` | `Login.jsx` | Authentication, session persistence, 1-click Demo Fill |
| **3** | `/dashboard` | `Dashboard.jsx` | Analytical KPI counters, recent admissions, quick navigation |
| **4** | `/students/add` | `StudentForm.jsx` | Student Registration with dynamic image preview & validation |
| **5** | `/students` | `ManageStudents.jsx` | Dynamic CRUD Data Table with search, edit, delete & view modal |

---

## 🔑 Default Evaluator Demo Credentials

For quick evaluation without manual registration:
* **Email**: `admin@college.edu`
* **Password**: `Password@123`
*(Or click the **"Quick Demo Fill"** button directly on the login page)*

---

## 🚀 How to Run the Project

### Prerequisites
* **Node.js** (v18 or higher) installed on your system.

### Steps
1. Open the project folder in your terminal:
   ```bash
   npm install
   npm run dev
   ```
2. Open the URL shown in your browser:
   ```text
   http://localhost:5173
   ```

### 💾 Running from a Pen Drive on Another Laptop
1. Copy the entire `student-management-system` folder to your USB drive.
2. If the other laptop has Node.js installed, open terminal in the folder and run:
   ```bash
   npm run dev
   ```
3. Default demo students and login credentials are pre-seeded in the code, so all tables and features will load immediately!

---

## 📚 Viva-Voce Study Reference

1. **What is React?**
   A declarative, component-based JavaScript library for building fast, interactive user interfaces.
2. **What is JSX?**
   JavaScript XML — a syntax extension that lets us write HTML-like elements inside JavaScript, which Vite/Babel compiles into `React.createElement` calls.
3. **What is `useState`?**
   A React Hook that allows functional components to maintain and update local state, triggering a re-render when state changes.
4. **What is `useEffect`?**
   A React Hook used for managing side effects (e.g. data fetching, reading parameters, syncing with storage). The dependency array controls when it re-executes.
5. **How does client-side routing work in React?**
   Using `react-router-dom`, the application intercepts navigation events and updates the view dynamically without reloading the browser page.
6. **How does Dynamic Image Preview work?**
   The `FileReader` API reads the local file input as a Data URL. When loaded, this Data URL is set into state and rendered inside an `<img>` tag, giving an instantaneous preview.
7. **Why do we compress images via Canvas?**
   Browser `localStorage` has a strict storage quota of roughly 5 MB. By drawing the uploaded image onto an HTML5 canvas and exporting a resized JPEG Base64 string, we prevent exceeding this limit.
8. **Why are passwords hashed with SHA-256?**
   To avoid storing plain-text credentials in storage. Web Crypto API computes a one-way mathematical hash before saving.
