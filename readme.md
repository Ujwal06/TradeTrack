# TradeTrack — Personal Trading Journal & Portfolio Management

TradeTrack is a full-stack web application designed to help individual traders manage their trading activities, monitor capital allocation, track profit and loss, and review trading decisions.

The application provides a centralized dashboard for recording intraday and swing trades, monitoring trading performance, and maintaining a structured trading journal.

## Features

- **User Authentication:** Secure signup and login using JWT authentication and BCrypt password hashing.
- **Trading Dashboard:** View trading balances, total profit and loss, and performance summaries.
- **Capital Management:** Maintain separate capital allocations for intraday and swing trading.
- **Trade Management:** Record, open, and close trades.
- **Profit & Loss Tracking:** Calculate gross P&L, charges, and net P&L.
- **Trading Journal:** Record entry reasons, exit reasons, strategies, lessons learned, and mistakes.
- **Performance Tracking:** Review trade history and trading performance.
- **Responsive Interface:** Access the application from desktop and mobile devices.

## Tech Stack

### Backend
- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA
- H2 Database

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- Axios
- Recharts

### Development Tools
- IntelliJ IDEA
- Visual Studio Code
- Git & GitHub
- Postman

## Project Structure

```text
Trade-track/
├── src/
│   └── main/
│       ├── java/
│       └── resources/
├── frontend/
│   ├── public/
│   └── src/
├── pom.xml
└── README.md
```

## Getting Started

### Prerequisites
- Java 21
- Node.js and npm
- Git
- IntelliJ IDEA or another Java IDE

### 1. Clone the Repository

```bash
git clone https://github.com/Ujwal06/TradeTrack.git
cd Trade-track
```

### 2. Configure JWT Secret

Set a secure Base64-encoded JWT secret as an environment variable named `JWT_SECRET`.

### 3. Start the Backend

From the project root:

```bash
./mvnw spring-boot:run
```

If the Maven wrapper is unavailable, use:

```bash
mvn spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Security

- Passwords are hashed using BCrypt.
- JWT is used for authentication.
- Sensitive configuration is supplied through environment variables.
- Local database files and environment files should not be committed to GitHub.

## Project Purpose

TradeTrack is being developed as a personal project to strengthen full-stack development skills and explore practical financial tracking, application security, REST API development, and responsive UI design.

## Features

## Application Screenshots

### 1. Trading Dashboard
![TradeTrack Dashboard](screenshots/dashboard.png)

### 2. Trade Management
![Trade Management](screenshots/trade-management.png)

### 3. Trading Journal
![Trading Journal](screenshots/trading-journal.png)

## Future Improvements

- Advanced performance analytics.
- Interactive trading charts.
- Enhanced trade filtering and reporting.
- Automated testing.
- Cloud database integration.

## Author

**Ujwal Kumar R.**

- GitHub: [Ujwal06](https://github.com/Ujwal06)
- Project: [TradeTrack](https://github.com/Ujwal06/TradeTrack)
