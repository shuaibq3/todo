# Web Client

The React-based frontend for the Todo application.

## Features

- **Authentication**: Secure login and session management.
- **Kanban Board**: Drag-and-drop interface for task statuses (Todo, Doing, Done, Cancelled).
- **Task Management**: Create, edit, and delete todos with ease.
- **Task Sharing**: Share todos with other users.
- **File Attachments**: Upload and download task attachments.
- **Custom Fields**: Manage user-defined fields on tasks.

## Tech Stack

- **React**: UI library for building components.
- **TypeScript**: Ensuring type safety across the application.
- **Vite**: Modern build tool for fast development.
- **Lucide React**: Comprehensive icon set.
- **Framer Motion**: Smooth animations for transitions and drag-and-drop.

## Getting Started

### Prerequisites

Ensure you have installed the root dependencies from the project root.

### Environment Configuration

Create a `.env` file in this directory with the backend API URL:

```bash
cp .env.example .env
```

### Development

Run the web client in development mode:

```bash
npm run dev
```

### Build

Create a production build:

```bash
npm run build
```

## Structure

- `src/components`: UI components, layouts, and views.
- `src/services`: Logic for communicating with the backend APIs.
- `src/store`: Application state management.
- `src/types`: TypeScript definitions and interfaces.
- `src/utils`: Helper functions and utilities.
