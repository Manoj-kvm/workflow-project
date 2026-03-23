# 🌌 Hallez.IO | Industrial Workflow Automation

A high-premium, enterprise-grade workflow automation platform designed with a **Control Plane** aesthetic. Orchestrate complex business processes, automate decision-making with a dynamic rule engine, and maintain a full audit trail of every operational lifecycle.

---
## 🎥 Demo Video

<iframe 
  src="https://drive.google.com/file/d/1-iUezEHAUrKiKbO6zaN6m1_9iXWVw3Pv/view?usp=drive_link" 
  width="100%" 
  height="480" 
  allow="autoplay">
</iframe>

## 🚀 Quick Start Guide

### 📂 1. Repository Preparation
Clone the repository and initialize the project structure:
```bash
git clone <repo-url>
cd hallez
```

### 🧠 2. Backend Configuration (The Engine)
The backend manages the execution logic, data persistence, and security layers.

1. **Enter Industry Core**:
   ```bash
   cd backend
   ```
2. **Install Atomic Dependencies**:
   ```bash
   npm install
   ```
3. **Configure Intelligence (.env)**:
   Ensure your `MONGODB_URI` and `JWT_SECRET` are correctly defined in `backend/.env`.
4. **Seed the Environment**:
   Initialize the database with the core operational blueprint and test users:
   ```bash
   npm run seed
   ```
5. **Ignite the Server**:
   ```bash
   npm run dev
   ```
   *The engine will be operational at `http://localhost:5000`*

### 🎨 3. Frontend Configuration (The Console)
The frontend provides the high-density operational interface and designer.

1. **Enter Control Console**:
   ```bash
   cd frontend
   ```
2. **Install Interface Modules**:
   ```bash
   npm install
   ```
3. **Launch the Visualizer**:
   ```bash
   npm run dev
   ```
   *Access the platform at `http://localhost:3000`*

---

## 🔑 Operational Credentials
Use these pre-seeded identities to explore the system's role-based access controls:

| Role | Email | Password |
| :--- | :--- | :--- |
| **System Admin** | `admin@example.com` | `password123` |
| **Project Manager** | `manager@example.com` | `password123` |
| **Quality Reviewer** | `reviewer@example.com` | `password123` |

---

## 🛠️ Tech Stack & Architecture

### **The Core Engine (Backend)**
*   **Infrastructure**: Node.js & Express.js
*   **Intelligence**: Dynamic Rule Engine (Runtime expression evaluation)
*   **Persistence**: MongoDB with Mongoose ODM
*   **Security**: JSON Web Tokens (JWT) & Bcrypt.js hashing

### **The Operator Console (Frontend)**
*   **Framework**: React 18+ (Vite)
*   **Aesthetics**: TailwindCSS (Tailored Dark Theme / Glassmorphism)
*   **Motion**: Framer Motion (State-aware transitions)
*   **Icons**: Lucide-React

---

## 📖 Key Concepts

- **Blueprints (Workflows)**: The structural map of a process including steps and routing logic.
- **Logic Map (Step Sequence)**: A linear or branched sequence of steps (Approval, Notification, or Task).
- **Rule Engine**: Evaluates JSON payloads against logical expressions (e.g., `amount > 500 && country == 'US'`) to determine the next execution step.
- **Execution Audit**: A step-by-step history of every decision made by the engine, including evaluation logs for every rule.

---

## 🛡️ Best Practices
*   **IP Whitelisting**: Ensure your local IP is whitelisted in your MongoDB Atlas cluster settings to prevent connection timeouts.
*   **Port Collisions**: The system is designed to run on `3000` (Frontend) and `5000` (Backend). Ensure these ports are available.

---
*Created with ❤️ for Advanced Automation.*
