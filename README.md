# Todo App (Monorepo)

A comprehensive microservices-based Todo application built with TypeScript, featuring a React frontend and multiple Express-based backends, following Clean Architecture principles.

## Project Overview

This project is a task management system that allows users to create, update, delete, and manage todos. Key features include:
- **List & Kanban Views**: Manage tasks through different visual representations.
- **Microservices Architecture**: Separate services for Auth, User, Todo, and Uploads.
- **Sharing**: Collaborative todo management.
- **Attachments**: Support for file attachments on tasks.
- **Custom Fields**: User-defined fields for todos.
- **Clean Architecture**: Decoupled business logic from infrastructure.

## Repository Structure

- [**`clients/web`**](./clients/web/README.md): React-based frontend application.
- [**`server`**](./server/README.md): Core business logic and domain entities (shared across services).
- [**`infrastructure`**](./infrastructure/README.md): Express gateways and infrastructure-specific implementations.
- [**`common`**](./common/): Shared utilities and types used throughout the monorepo.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd todo
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. **Environment Configuration**:
   Create the environment variable files for both the server and client using the provided examples:

   ```bash
   # Server (core services)
   cp server/.env.example server/.env

   # Web Client
   cp clients/web/.env.example clients/web/.env
   ```

4. **Database Setup**:
   Initialize the SQLite database and run migration scripts:

   ```bash
   npm run migrate
   ```

### Running the Application

You can start all services and the web client concurrently:

```bash
npm run dev
```

Alternatively, you can start specific components:

- API Gateway: `npm run dev:api-gateway`
- Auth Service: `npm run dev:auth-express`
- User Service: `npm run dev:user-express`
- Todo Service: `npm run dev:todo-express`
- Upload Service: `npm run dev:upload-express`
- Web Client: `npm run dev:web-client`

## Documentation

For more detailed information, please refer to the specific READMEs in each directory:
- [Web Client Documentation](./clients/web/README.md)
- [Server Logic Documentation](./server/README.md)
- [Infrastructure Documentation](./infrastructure/README.md)
