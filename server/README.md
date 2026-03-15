# Core Services (Business Logic)

This directory contains the central business logic, domain entities, and repository interfaces for the Todo application. It follows Clean Architecture principles to ensure the core logic remains independent of frameworks and external services.

## Modular Structure

The logic is organized into several key modules:

- **Auth**: Logic for user authentication, password hashing, and token generation.
- **User**: Domain logic related to user accounts and profiles.
- **Todo**: The core of the application, managing tasks, statuses, sharing, and custom fields.
- **Upload**: Business rules for handling file attachments and storage metadata.

## Architecture

- **Entities**: Plain TypeScript classes representing the business data.
- **Repositories**: Interfaces that define how data should be persisted (decoupled from the implementation).
- **Use Cases**: Specific business rules for each feature (e.g., `CreateTodo`, `ShareTodo`).

## Data Persistence

The application uses a **Database Factory** to manage connectivity. While it defaults to **SQLite**, the implementation can be easily extended to support other databases like PostgreSQL by implementing the `IDatabase` interface.

### Database Files
- `database/sqlite.db.ts`: SQLite implementation.
- `database/postgres.db.ts`: PostgreSQL implementation (optional).
- `database/factory.ts`: Logic for selecting the database based on environment configuration.

## Environment Configuration

Copy `.env.example` to `.env` in this directory and configure your settings:

```bash
cp .env.example .env
```

## Database Setup

Initialize the database schema by running migrations (requires `ts-node` installed or run via npm):

```bash
npm run migrate
```
