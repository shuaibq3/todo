# Infrastructure Layer

The infrastructure layer acts as the bridge between the external world (HTTP requests, APIs) and the core business logic. It contains the Express.js servers and external adapters.

## Project Structure

This layer is organized into several Express-based services:

### 1. API Gateway
- **Directory**: `express/api-gateway`
- **Role**: Entry point for the frontend, routes requests to the appropriate microservices.

### 2. Microservices (Express Wrappers)
Each service wraps the core logic from the `server` directory in an Express server:
- **Auth Service**: `express/auth`
- **User Service**: `express/user`
- **Todo Service**: `express/todo`
- **Upload Service**: `express/upload`

## Features

- **Route Handling**: Maps incoming HTTP requests to business use cases.
- **Request Validation**: Ensures incoming data matches expected formats.
- **Authentication Middleware**: Validates JWT tokens provided by the client.
- **API Versioning**: Follows RESTful patterns with versioned endpoints (e.g., `/api/v1`).

## Setup and Development

Each sub-package has its own `package.json` and `tsconfig.json`. While they can be developed independently, they are typically orchestrated from the root monorepo using:

```bash
npm run dev
```

## Communication

The individual services are designed to be decoupled. In this implementation, the API Gateway acts as a proxy, ensuring a unified interface for the frontend client.
