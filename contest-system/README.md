# Contest Participation System

A robust backend system built with Strapi v4 and PostgreSQL for managing contests, questions, and user participation.

## Features

- **Role-Based Access Control**:
  - **Admin**: Full access to manage contests and questions
  - **VIP**: Access to all contests (Normal + VIP)
  - **Normal**: Access to normal contests only
  - **Guest**: View-only access

- **Contest Management**:
  - Create/Edit/Delete contests
  - Set start/end times
  - Define access levels (Normal/VIP)
  - Manage prizes

- **Question System**:
  - Multiple types: Single-select, Multi-select, True/False
  - Weighted scoring
  - Negative marking support

- **Participation & Scoring**:
  - Real-time scoring
  - Leaderboard generation
  - Tie-breaking based on completion time
  - Automatic prize distribution

- **Security**:
  - JWT Authentication
  - Rate limiting (100 requests / 15 mins)
  - Input validation
  - Secure password hashing

## Prerequisites

- Node.js >= 14.x
- PostgreSQL >= 13.x
- NPM or Yarn

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd contest-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   HOST=0.0.0.0
   PORT=1337
   APP_KEYS=your_app_keys
   API_TOKEN_SALT=your_salt
   ADMIN_JWT_SECRET=your_admin_secret
   TRANSFER_TOKEN_SALT=your_transfer_salt
   JWT_SECRET=your_jwt_secret
   
   # Database
   DATABASE_CLIENT=postgres
   DATABASE_HOST=localhost
   DATABASE_PORT=5432
   DATABASE_NAME=contest_system
   DATABASE_USERNAME=postgres
   DATABASE_PASSWORD=postgres
   DATABASE_SSL=false
   ```

4. **Start the server**
   ```bash
   npm run develop
   ```

## API Documentation

See [API_DOCS.md](./API_DOCS.md) for detailed endpoint documentation.

## Postman Collection

Import `Contest_System.postman_collection.json` into Postman to test the APIs.

## Testing

Run the test suite:
```bash
npm test
```
