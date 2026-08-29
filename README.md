# EventPro 🎟️

A full-stack Event Management & Ticket Validation System built with **Node.js**, **Express**, and **Microsoft SQL Server**. 

EventPro is designed with enterprise database integrity standards, featuring **ACID-compliant transaction processing** to prevent overbooking, autonomous database security triggers, dynamic analytical views, and an administrative dashboard.

---

## ✨ Key Features

* **ACID-Compliant Ticket Booking:** Implements strict database transaction handling and isolation levels to prevent race conditions and ticket overbooking.
* **Database Security Triggers:** Automated SQL triggers enforce real-time business constraints, audit logging, and authorization checks directly at the database layer.
* **Dynamic Analytics Views:** Pre-aggregated SQL views for real-time reporting on ticket sales, revenue metrics, seat availability, and event attendance.
* **RESTful API Architecture:** Clean, modular Express routing handling authentication, event creation, ticket validation, and reporting endpoints.
* **Responsive Frontend:** Fast, lightweight client interface for browsing events, purchasing tickets, and validating passes.

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** Microsoft SQL Server (T-SQL, Stored Procedures, Views, Triggers, Transactions)
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla ES6+)
* **Tools & Environment:** Git, SQL Server Management Studio (SSMS), dotenv

---

## 📁 Project Structure

```text
EventPro/
├── database/            # SQL scripts: schemas, views, stored procedures, and triggers
├── public/              # Frontend UI assets (HTML, CSS, client-side JS)
├── .env                 # Local environment variables & DB configuration
├── db.js                # Database connection pooling & configuration
├── package.json         # Project dependencies & scripts
├── package-lock.json    # Dependency lockfile
├── README.md            # Project documentation
└── server.js            # Express application entry point & API routes

🚀 Getting Started

Follow these steps to set up and run EventPro locally.

1. Prerequisites
Node.js (v16 or higher)

Microsoft SQL Server installed and running

SQL Server Management Studio (SSMS) or Azure Data Studio

2. Database Setup
Open SSMS or your preferred SQL client and connect to your SQL Server instance.

Execute the schema script located inside the database/ directory to create tables, constraints, and relationships.

Execute the stored procedures, triggers, and analytical views from the database/ directory.

3. Clone & Install Dependencies
Bash
# Clone the repository
git clone [https://github.com/Saad-GHub/EventPro.git](https://github.com/Saad-GHub/EventPro.git)

# Navigate into the project directory
cd EventPro

# Install project dependencies
npm install
4. Configure Environment Variables
Create or configure the .env file in the root directory with your local SQL Server credentials:

Code snippet
PORT=3000
DB_USER=your_sql_username
DB_PASSWORD=your_sql_password
DB_SERVER=localhost
DB_NAME=EventProDB
DB_PORT=1433
5. Run the Application
Bash
# Start the Express server
node server.js
Open your browser and navigate to:

Plaintext
http://localhost:3000

🔒 Database Architecture & Concurrency Highlights
Concurrency Control: Utilizes explicit transaction rollbacks (BEGIN TRANSACTION, COMMIT, ROLLBACK) during high-frequency ticket checkout to eliminate race conditions.

Data Integrity: Implements cascading foreign keys, check constraints, and parameterized queries to mitigate SQL injection risks.
