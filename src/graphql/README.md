# GraphQL Integration for rk-exchange-admin-api

## Overview

This module adds comprehensive GraphQL support to the NestJS rk-exchange-admin-api project, providing an alternative API interface alongside the existing REST endpoints.

## Features

- **GraphQL Schema Auto-generation**: Automatically generates GraphQL schema from TypeScript decorators
- **Apollo Server Integration**: Uses Apollo Server v4 for GraphQL processing
- **Security Integration**: Full integration with existing JWT authentication and role-based permissions
- **Playground Support**: GraphQL Playground available for development and testing
- **Type Safety**: Full TypeScript support with GraphQL types and resolvers

## GraphQL Endpoints

### User Management Queries

#### Get All Users (with pagination and filtering)
```graphql
query GetUsers($pagination: PaginationInput, $filter: UserFilterInput) {
  getUsers(pagination: $pagination, filter: $filter) {
    data {
      id
      email
      firstName
      lastName
      isVerified
      roles
      createdAt
    }
    total
    page
    limit
    totalPages
    hasNext
    hasPrev
  }
}
```

**Variables Example:**
```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "sortBy": "createdAt",
    "sortOrder": "desc"
  },
  "filter": {
    "email": "user@example.com",
    "isVerified": "APPROVED"
  }
}
```

#### Get Single User
```graphql
query GetUser($id: String!) {
  getUser(id: $id) {
    id
    email
    firstName
    lastName
    phone
    country
    city
    isBlocked
    isDisabledAccount
    isVerified
    roles
    roleCount
    createdAt
    updatedAt
  }
}
```

### User Management Mutations

#### Update KYC Status
```graphql
mutation UpdateKycStatus($id: String!, $input: UpdateKycStatusInput!) {
  updateUserKycStatus(id: $id, input: $input) {
    id
    email
    isVerified
    updatedAt
  }
}
```

**Variables Example:**
```json
{
  "id": "user-uuid-here",
  "input": {
    "kycStatus": "APPROVED",
    "reason": "All documents verified successfully"
  }
}
```

### Role Management Queries

#### Get All Roles
```graphql
query GetRoles($pagination: PaginationInput) {
  getRoles(pagination: $pagination) {
    data {
      id
      role
      userCount
      permissionCount
      createdAt
    }
    total
    totalPages
  }
}
```

#### Get Single Role
```graphql
query GetRole($id: String!) {
  getRole(id: $id) {
    id
    role
    userCount
    permissionCount
    createdAt
    updatedAt
  }
}
```

## Authentication

GraphQL endpoints use the same JWT authentication as REST endpoints:

```javascript
// Include JWT token in request headers
{
  "Authorization": "Bearer your-jwt-token-here"
}
```

## Permissions

All GraphQL resolvers respect the same role-based permission system:

- **User Management**: Requires `user-management` page permissions
  - `canview`: View users and user details
  - `canupdate`: Update user KYC status
- **Role Management**: Requires `role-management` page permissions
  - `canview`: View roles and role details

## Development Tools

### GraphQL Playground

When running in development mode, GraphQL Playground is available at:
```
http://localhost:3000/graphql
```

### Schema Generation

The GraphQL schema is automatically generated and saved to:
```
src/graphql/schema.gql
```

## Special Features

### Pagination with limit=0

Similar to REST endpoints, you can use `limit: 0` in pagination to retrieve ALL records:

```graphql
query GetAllUsers {
  getUsers(pagination: { limit: 0 }) {
    data {
      id
      email
    }
    total
  }
}
```

## Error Handling

GraphQL endpoints return structured errors:

```json
{
  "errors": [
    {
      "message": "User with ID uuid not found",
      "extensions": {
        "code": "NOT_FOUND"
      }
    }
  ]
}
```

## Type Definitions

### Input Types

- `PaginationInput`: Pagination parameters (page, limit, sortBy, sortOrder)
- `UserFilterInput`: User filtering options (email, name, status, etc.)
- `UpdateKycStatusInput`: KYC status update parameters

### Object Types

- `User`: Complete user information with roles
- `Role`: Role information with usage statistics
- `PaginatedUsers`: Paginated user results
- `PaginatedRoles`: Paginated role results

## Integration Notes

- **Existing Services**: GraphQL resolvers use the same service layer as REST controllers
- **Database**: Uses the same Prisma ORM and database connections
- **Security**: Leverages existing authentication guards and permission decorators
- **Validation**: Input validation using class-validator decorators

## Future Enhancements

Potential areas for expansion:

1. **Subscriptions**: Real-time updates for user status changes
2. **File Upload**: GraphQL support for document uploads
3. **Batch Operations**: GraphQL mutations for bulk operations
4. **Caching**: Redis-based caching for frequently accessed data
5. **Rate Limiting**: GraphQL-specific rate limiting

## Testing GraphQL

You can test GraphQL queries using:

1. **GraphQL Playground**: Built-in development interface
2. **Postman**: Import GraphQL schema and test queries
3. **curl**: Direct HTTP requests to `/graphql` endpoint
4. **Apollo Client**: For frontend integration testing

Example curl request:
```bash
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{"query": "query { getUsers { data { id email } } }"}'
```