# Refactored Authentication System with DTOs and Enhanced Swagger

## Overview

The authentication system has been refactored to use Data Transfer Objects (DTOs) instead of individual parameters, with comprehensive Swagger API documentation. This improves type safety, validation, and API documentation.

## Key Improvements

### 1. DTO-Based Architecture
- **Before**: Methods accepted individual string parameters
- **After**: Methods accept structured DTO objects with validation

### 2. Enhanced Type Safety
- Proper TypeScript types with null handling
- Comprehensive validation decorators
- Clear parameter requirements

### 3. Comprehensive Swagger Documentation
- Detailed API operation descriptions
- Response schemas with examples
- Error response documentation
- Clear parameter descriptions

## DTO Structure

### Authentication DTOs

#### `RegisterDto`
```typescript
{
  email: string;           // Required, validated email
  password: string;        // Required, min 6 characters
  firstName?: string;      // Optional
  lastName?: string;       // Optional
}
```

#### `LoginDto`
```typescript
{
  email: string;           // Required, validated email
  password: string;        // Required, min 6 characters
}
```

#### `GoogleTokenDto`
```typescript
{
  idToken: string;         // Required, Google ID token
}
```

### Response DTOs

#### `AuthResponseDto`
```typescript
{
  access_token: string;    // JWT token
  user: UserResponseDto;   // User profile
}
```

#### `UserResponseDto`
```typescript
{
  id: string;              // User ID
  email: string;           // User email
  firstName?: string;      // First name
  lastName?: string;       // Last name
  isVerified?: string;     // Verification status
  createdAt?: Date;        // Account creation date
}
```

#### `ProfileResponseDto`
```typescript
{
  userId: string;          // User ID
  email: string;           // User email
  firstName?: string;      // First name
  lastName?: string;       // Last name
}
```

## API Endpoints Documentation

### POST /auth/register

**Description**: Create a new user account with email and password

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "strongpassword",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response** (201 Created):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-v4-string",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "isVerified": "NOTREADY",
    "createdAt": "2025-01-16T10:30:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Validation errors or user already exists
- `401 Unauthorized`: Invalid credentials

### POST /auth/login

**Description**: Authenticate user with email and password

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "strongpassword"
}
```

**Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-v4-string",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "isVerified": "NOTREADY",
    "createdAt": "2025-01-16T10:30:00.000Z"
  }
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid credentials, account blocked, or disabled

### GET /auth/profile

**Description**: Retrieve authenticated user profile information

**Headers**: 
```
Authorization: Bearer <jwt_token>
```

**Response** (200 OK):
```json
{
  "userId": "uuid-v4-string",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid or missing JWT token

## Google Authentication

### GET /auth/google

**Description**: Initiate Google OAuth login flow

**Response**: Redirects to Google OAuth consent screen

### POST /auth/google/token

**Description**: Exchange Google ID token for application JWT token

**Request Body**:
```json
{
  "idToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-v4-string",
    "email": "user@gmail.com",
    "firstName": "John",
    "lastName": "Doe",
    "isVerified": "NOTREADY",
    "createdAt": "2025-01-16T10:30:00.000Z"
  }
}
```

### GET /auth/google/callback

**Description**: Handle Google OAuth callback

**Response**: HTML page with authentication result

## Validation Features

### Email Validation
- Proper email format validation
- Custom error messages
- Unique email constraint in database

### Password Validation
- Minimum 6 characters
- Custom validation messages
- Secure bcrypt hashing

### Optional Fields
- firstName and lastName are optional
- Proper null/undefined handling
- TypeScript type safety

## Enhanced Security Features

### Account Status Validation
- Checks for blocked accounts
- Checks for disabled accounts
- Proper error responses

### JWT Token Management
- Secure token generation
- User profile in JWT payload
- Token-based authentication

### Error Handling
- Consistent error responses
- Proper HTTP status codes
- Descriptive error messages

## Swagger Documentation Features

### Operation Documentation
- Clear operation summaries
- Detailed descriptions
- HTTP method specifications

### Parameter Documentation
- Required/optional parameter indication
- Parameter descriptions and examples
- Type specifications

### Response Documentation
- Success response schemas
- Error response documentation
- HTTP status code specifications

### Request/Response Examples
- Real-world JSON examples
- Clear parameter formats
- Response structure documentation

## Testing the Refactored System

### Using cURL

**Register a new user**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Login with the user**:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Access profile**:
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Swagger UI

1. Start the application: `npm run start:dev`
2. Open browser to: `http://localhost:3000/api`
3. Use the interactive Swagger documentation to test all endpoints

## Benefits of the Refactored System

### Developer Experience
- Clear API contracts with DTOs
- Comprehensive Swagger documentation
- Better type safety and autocompletion

### Maintainability
- Structured request/response handling
- Consistent validation patterns
- Clear separation of concerns

### API Documentation
- Self-documenting API with Swagger
- Clear parameter requirements
- Real-world examples and schemas

### Error Handling
- Consistent error response format
- Descriptive error messages
- Proper HTTP status codes

The refactored authentication system provides a robust, well-documented, and type-safe foundation for user authentication with comprehensive API documentation.