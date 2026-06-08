# User Authentication and Authorization System

This is a complete user authentication and authorization system built with Node.js, Express.js, MongoDB, and JWT tokens. It also includes Auth0 integration for social login capabilities and a frontend interface for user interaction.

🚀 Live Demo
Backend Deployment
🔗https://user-authentication-j6q9.onrender.com/ 

## Features

- User registration with validation
- User login with JWT token generation
- Protected routes using middleware
- Password hashing with bcrypt
- MongoDB integration with Mongoose
- Environment-based configuration
- Auth0 integration for social login
- Frontend interface for user authentication

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens) and Auth0
- **Password Security**: bcrypt
- **Validation**: express-validator

## Project Structure

```
project/
├── controllers/
│   └── authController.js
├── models/
│   └── User.js
├── routes/
│   └── authRoutes.js
├── middleware/
│   └── authMiddleware.js
├── config/
│   └── database.js
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── .env
├── app.js
└── server.js
```

## API Endpoints

### Authentication Routes

| Endpoint             | Method | Description         | Authentication |
| -------------------- | ------ | ------------------- | -------------- |
| `/api/auth/register` | POST   | Register a new user | None           |
| `/api/auth/login`    | POST   | Authenticate user   | None           |
| `/api/auth/profile`  | GET    | Get user profile    | Bearer Token   |

### Auth0 Routes

| Endpoint    | Method | Description    |
| ----------- | ------ | -------------- |
| `/login`    | GET    | Auth0 login    |
| `/logout`   | GET    | Auth0 logout   |
| `/callback` | GET    | Auth0 callback |

## Frontend Interface

The frontend provides a user-friendly interface for:

- User registration
- User login (JWT-based)
- Social login (Auth0)
- User profile display
- Session management

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file based on `.env.example` and configure your environment variables:

   ```
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d

   # Auth0 Configuration
   AUTH0_SECRET=a long, randomly-generated string stored in env
   AUTH0_BASE_URL=http://localhost:3000
   AUTH0_CLIENT_ID=your_auth0_client_id
   AUTH0_ISSUER_BASE_URL=your_auth0_domain
   ```

4. Start the development environment:

   ### Using Batch Files (Windows):

   - `dev-environment.bat` - Interactive menu for managing the development environment

   ### Using NPM Commands:

   ```
   npm start
   ```

   or for development with auto-restart:

   ```
   npm run dev
   ```

5. Access the application in your browser at `http://localhost:3000`

## Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `JWT_EXPIRES_IN`: JWT token expiration time
- `AUTH0_SECRET`: Secret for Auth0 session encryption
- `AUTH0_BASE_URL`: Base URL of your application
- `AUTH0_CLIENT_ID`: Auth0 application client ID
- `AUTH0_ISSUER_BASE_URL`: Auth0 domain URL

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Input validation is implemented using express-validator
- Auth0 provides additional authentication options
- CORS and helmet can be added for additional security
- Database connections include retry logic for handling temporary outages

## Dependencies

- bcryptjs: Password hashing
- dotenv: Environment variable management
- express: Web framework
- express-openid-connect: Auth0 integration
- express-validator: Request validation
- jsonwebtoken: JWT token generation and verification
- mongoose: MongoDB object modeling
