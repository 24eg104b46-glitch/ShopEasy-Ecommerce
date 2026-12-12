CODEALPHA SIMPLE E-COMMERCE STORE
================================

Technology:
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: MySQL

SETUP (Windows)
---------------

1. Install Node.js and MySQL Workbench.
2. Open MySQL Workbench and connect to your local MySQL server.
3. Open database/schema.sql, select all SQL and click the lightning bolt Execute button.
   This creates the database and tables and inserts three sample products.
4. In the project folder, copy .env.example and rename the copy to .env.
5. Open .env and set DB_PASSWORD to your MySQL root password.
   If your MySQL root account has no password, use DB_PASSWORD=
6. Open PowerShell in the project folder and run:

   npm install
   npm start

7. Open this address in Chrome:

   http://localhost:5000

API TESTS
---------
GET  http://localhost:5000/api/health
GET  http://localhost:5000/api/products
GET  http://localhost:5000/api/products/1

The website includes:
- Product listing
- Add to cart and cart total
- User registration and login
- Order processing (login required)
- My orders API

IMPORTANT
---------
- Run "npm start" from the main project folder, not from backend.
- Keep the terminal open while using the website.
- Never share your .env file or database password.
- This is a learning project. Add production security and validation before public deployment.
