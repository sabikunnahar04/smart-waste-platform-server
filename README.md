
# Smart Waste Collection & Recycling Platform - Server

The backend of Smart Waste Collection & Recycling Platform, built to manage authentication, waste collection requests, payments, recycling activities, and administrative operations.

## Live Backend

https://smart-waste-platform-server-five.vercel.app

## API Base URL

https://smart-waste-platform-server-five.vercel.app/api

## GitHub Repositories

**Server:**  
https://github.com/sabikunnahar04/smart-waste-platform-server

**Client:**  
https://github.com/sabikunnahar04/smart-waste-platform-client

## Project Overview

This backend provides RESTful APIs for the Smart Waste Collection & Recycling Platform. It handles user authentication, role-based access control, waste collection workflows, payment processing, recycling records, and AI chatbot communication.

The system supports three roles: Customer, Operator, and Admin.

## Key Features

### Authentication & Authorization
- Better Auth integration.
- Google authentication.
- JWT verification.
- Role-based access control.
- Protected API routes.

### Customer Management
- Customer profile management.
- Create and manage waste pickup requests.
- View personal request history.
- Cancel eligible requests.
- View payment history.

### Operator Management
- Manage assigned pickup requests.
- Schedule waste collection.
- Record actual collected waste weights.
- Automatic final fee calculation.
- Submit recycling information.

### Admin Management
- Manage waste categories.
- Manage operators.
- Manage collection areas.
- Approve and reject pickup requests.
- Assign and reassign operators.
- View dashboard statistics and analytics.

### Payment Integration
- Stripe Checkout integration.
- Secure payment session creation.
- Stripe webhook verification.
- Payment status management.
- Duplicate payment protection.

### AI Integration
- Google Gemini AI integration.
- Recycling-related chatbot API.
- Waste category guidance.
- Recycling and waste reduction suggestions.

### Additional Features
- Cloudinary image upload integration.
- MongoDB-based notification system.
- Request and payment validation.
- Search, filtering, and sorting.
- MongoDB aggregation for dashboard analytics.
- Error handling and API validation.

## Technologies Used

- Node.js
- Express.js
- MongoDB Native Driver
- Better Auth
- JWT
- Stripe
- Cloudinary
- Google Gemini AI
- dotenv
- CORS

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sabikunnahar04/smart-waste-platform-server.git
```

### 2. Navigate to the Project Directory

```bash
cd smart-waste-platform-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the server root directory.

Configure the required environment variables for MongoDB, Better Auth, Stripe, Cloudinary, Gemini AI, and the frontend URL.

Never commit `.env` files, secret keys, or private credentials to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

The backend server will run at:

http://localhost:5000

## Available Scripts

- `npm run dev` - Start the development server using Nodemon.
- `npm start` - Start the production server.

---
