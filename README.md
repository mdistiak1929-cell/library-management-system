# Library Management System

A full-stack web-based **Library Management System** built for our Software Engineering Lab project using **HTML, CSS, JavaScript**, **Node.js (Express.js)**, and **MySQL (XAMPP)**.

## Key Features
- **Authentication & Role Control:** Secure Login & Sign Up with email validation, password visibility toggle, and Admin/Librarian role-based permissions.
- **Live Dashboard:** Real-time statistics displaying Total Books, Total Members, and Active Loans.
- **Book Management:** Add, Edit, Live Search (by Title, Author, or ISBN), and Admin-only Delete for available books.
- **Member Management:** Register, Edit, Search members, and track active borrowed books per member.
- **Circulation & Fine System:** Issue and return books, filter records (All, Active, Overdue, Returned), and automatically calculate overdue fines at **10 BDT/day**.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL (XAMPP / phpMyAdmin)

## Team Members (6 Members)
1. **Member 1 Name:Md.Istiak Zaman** (ID: 2241081267) – Database Schema & Backend Core
2. **Member 2 Name:Nusrat Jahan** (ID:2241081278) – Authentication & Role-Based Access
3. **Member 3 Name:Mst.Rupali Akter** (ID:2241081279) – Dashboard & Live Analytics
4. **Member 4 Name:Nadia Akhter Lubna** (ID:2241081375) – Books Management & Live Search
5. **Member 5 Name:Israt Jahan Tamanna** (ID: 2241081388) – Members Management
6. **Member 6 Name:Afroza akter** (ID:2241081389) – Loans, Overdue Filter & Fine Calculation

## How to Run Locally
1. Start **Apache** and **MySQL** in XAMPP, then create the database and import `database.sql` via phpMyAdmin.
2. Open a terminal in the project root folder and install dependencies:
   ```bash
   npm install
