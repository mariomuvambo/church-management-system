# ⛪ Church Management System

A complete **Church Management System** built to manage church members, families, sacraments, contributions, events and groups.

The system provides a centralized platform for managing church information, user authentication, financial contributions, events and community participation.

---

## 📸 Screenshots

### Dashboard

![Dashboard](screenshots/dashboard.jpg)

### Members Management

![Members Management](screenshots/members.jpg)

### Contributions

![Contributions](screenshots/contributions.jpg)

### Events

![Events Management](screenshots/events.jpg)

### Sacraments

![Sacraments Management](screenshots/sacraments.jpg)

---

## 🚀 Technologies

### Frontend

* React
* React Router
* REST API integration
* Authentication
* Dashboards
* Forms
* Reusable components

### Backend

* Django
* Django REST Framework
* REST API
* JWT Authentication
* CRUD operations
* Database relationships
* Permissions and authorization

### Database

* PostgreSQL

### Development

* Git & GitHub
* Modular architecture
* Swagger / OpenAPI
* API testing

---

## 📌 Main Features

### 👥 Members Management

* Register and manage church members
* Search members
* Manage member information
* Associate members with families

### 👨‍👩‍👧 Family Management

* Create and manage families
* Associate members with families
* Manage family information

### ⛪ Sacraments

* Manage sacramental records
* Associate sacraments with members
* Manage sacrament information

### 💰 Contributions

* Manage contribution categories
* Register member contributions
* Track contributions
* View financial statistics

### 📅 Events

* Create and manage church events
* Manage event participants
* Track attendance
* View participation statistics

### 👥 Groups

* Create and manage church groups
* Manage group members
* Manage group leaders
* Track group memberships

### 📊 Dashboard

The system provides an overview of important information, including:

* Total members
* Families
* Sacraments
* Contributions
* Events
* Groups
* Participation statistics
* Financial information

---

## 🔐 Authentication & Authorization

The system implements authentication and authorization using JWT.

Available functionality includes:

* User registration
* Login
* Logout
* User profile
* JWT authentication
* Protected endpoints
* Permissions and authorization

---

## 🌐 REST API

The backend provides RESTful APIs for communication between the frontend and backend.

Main API resources include:

```text
/api/auth/
/api/members/
/api/sacraments/
/api/contributions/
/api/events/
/api/groups/
```

The APIs support common operations such as:

* `GET` — Retrieve data
* `POST` — Create data
* `PUT/PATCH` — Update data
* `DELETE` — Remove data

---

## 📚 API Documentation

The REST API is documented using **Swagger / OpenAPI**.

The documentation makes it possible to:

* Explore available endpoints
* Test API requests
* View request parameters
* View request and response structures
* Understand authentication requirements

---

## 🏗️ Architecture

The application follows a frontend/backend architecture:

```text
React
  │
  │ REST API
  ▼
Django REST Framework
  │
  │ Django ORM
  ▼
PostgreSQL
```

The backend is organized into separate modules according to the main business areas of the system.

---

## 🧩 Main Modules

The system is divided into different modules:

```text
Accounts
Members
Families
Sacraments
Contributions
Events
Groups
```

This modular approach makes the system easier to maintain, extend and scale.

---

## 🛠️ Project Structure

A simplified view of the project:

```text
church-management-system/
│
├── accounts/
├── members/
├── sacraments/
├── contributions/
├── events/
├── groups/
│
├── screenshots/
│   ├── dashboard.jpg
│   ├── dashboard2.jpg
│   ├── members.jpg
│   ├── contributions.jpg
│   ├── events.jpg
│   └── sacraments.jpg
│
├── manage.py
├── README.md
└── ...
```

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/mariomuvambo/church-management-system.git
```

```bash
cd church-management-system
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure the database

Create a PostgreSQL database and configure the required environment variables.

Example:

```env
DB_NAME=church_management
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

> Do not commit real passwords, secret keys or other sensitive information to GitHub.

### 5. Run migrations

```bash
python manage.py migrate
```

### 6. Create a superuser

```bash
python manage.py createsuperuser
```

### 7. Start the backend

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

---

## 🧪 Testing

The backend includes tests for application modules.

Run the tests using:

```bash
python manage.py test
```

---

## 🎯 Project Goals

The main goals of this project are:

* Build a practical full-stack application
* Develop and consume REST APIs
* Implement authentication and authorization
* Work with relational databases
* Apply modular architecture
* Practice frontend/backend integration
* Apply Git and GitHub workflows
* Solve a real-world management problem

---

## 🔮 Future Improvements

Planned improvements include:

* 📱 React Native mobile application
* 🔔 Notifications
* 📊 Advanced reports
* 💰 Improved financial management
* 🔐 More advanced role-based permissions
* 🚀 Production deployment
* 🧪 Increased automated test coverage
* ⚡ Performance improvements

---

## 👨‍💻 About the Developer

### Mario Castigo Muvambo

Final-year **Management Informatics** student at **Eduardo Mondlane University**, with practical experience in software development and e-learning technologies.

Interested in:

* React
* JavaScript
* REST APIs
* Django / Django REST Framework
* Java
* Backend development
* PostgreSQL
* Git & GitHub
* E-learning technologies

This project was developed as a practical application of full-stack development concepts, including frontend development, backend API development, authentication, database design and software architecture.

---

## 📌 Project Status

🚧 **Under active development**

The system is being continuously improved with new features, optimizations and additional functionality.

---

## 📄 License

This project is intended for educational and portfolio purposes.
