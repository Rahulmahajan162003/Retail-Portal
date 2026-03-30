# Retail Portal - Automotive Dealer Management System (DMS)

A modern, high-performance Dealer Management System (DMS) designed for automotive retail. Built with a robust MERN-like stack (Next.js 16+, Express 5+, MongoDB), it features a premium glassmorphic UI, real-time analytics, and comprehensive lead/inventory management.

---

## 🚀 Key Features

- **📊 Dynamic Dashboard**: Real-time business insights with interactive charts powered by Recharts.
- **🚗 Inventory & Deals**: Complete vehicle lifecycle management from intake to appraisal and finalized deals.
- **👥 CRM & Lead Management**: Track customer interactions, service history, and sales pipelines.
- **🛠️ Service & Workshop**: Manage workshop tasks, parts inventory, and automotive service workflows.
- **🛡️ Secure Auth**: JWT-based authentication with role-based access controls.
- **✨ Premium UI/UX**: Smooth micro-interactions using Framer Motion and a sleek Tailwind CSS design.

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework**: [Next.js 16](https://nextjs.org/) (React 19 App Router)
- **Styling**: Tailwind CSS with sleek glassmorphism effects
- **Animations**: Framer Motion
- **Data Visualization**: Recharts
- **Form Handling**: React Hook Form + Zod validation

### **Backend**
- **Runtime**: Node.js
- **Framework**: [Express 5](https://expressjs.com/)
- **Database**: MongoDB via Mongoose
- **Security**: JWT (JSON Web Tokens) & BcryptJS for password hashing
- **Development**: Nodemon

---

## 📂 Project Structure

```text
├── backend/            # Express.js API
│   ├── controllers/    # Route controllers (Auth, Leads, Deals, etc.)
│   ├── models/         # Mongoose schemas (Vehicle, Customer, Deal, etc.)
│   ├── routes/         # API endpoint definitions
│   ├── services/       # Business logic (Workflow, Task services)
│   └── server.js       # Entry point
├── frontend/           # Next.js Application
│   ├── app/            # App Router pages (Dashboard, Inventory, Leads)
│   ├── components/     # Reusable UI, Charts, and Layout components
│   ├── hooks/          # Custom React hooks (API, State management)
│   └── public/         # Static assets
└── .gitignore          # Properly ignored dependencies and secrets
```

---

## ⚙️ Getting Started

### **1. Prerequisites**
- Node.js (v18+)
- MongoDB Atlas (or local instance)

### **2. Backend Setup**
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file and add your configuration:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```
4. Start the server (Dev Mode):
   ```bash
   npm run dev
   ```

### **3. Frontend Setup**
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📄 License

This project is licensed under the **ISC License**.

---

*Built with ❤️ for automotive specialists.*
