-- Initial Schema Migration (Updated with missing indexes from existing DB)

-- User Table
CREATE TABLE IF NOT EXISTS user (
    username TEXT PRIMARY KEY,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT
);

-- Attachments Table
CREATE TABLE IF NOT EXISTS attachments (
    path TEXT PRIMARY KEY,
    metadata TEXT NOT NULL,
    uploadTimestamp TEXT NOT NULL
);

-- User Attachments Table (Ownership/Direct Access)
CREATE TABLE IF NOT EXISTS userAttachments (
    attachmentPath TEXT NOT NULL,
    username TEXT NOT NULL,
    FOREIGN KEY (username) REFERENCES user(username),
    FOREIGN KEY (attachmentPath) REFERENCES attachments(path),
    UNIQUE(attachmentPath, username)
);

-- Todo Table
CREATE TABLE IF NOT EXISTS todo (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    ownerId TEXT NOT NULL,
    status TEXT DEFAULT 'todo',
    parentId TEXT,
    createTimestamp TEXT NOT NULL,
    updateTimestamp TEXT NOT NULL,
    FOREIGN KEY (ownerId) REFERENCES user(username),
    FOREIGN KEY (parentId) REFERENCES todo(id)
);

-- Indexes for Todo
CREATE INDEX IF NOT EXISTS statusIndex ON todo (status);
CREATE INDEX IF NOT EXISTS updateTimeIndex ON todo (updateTimestamp);

-- Todo Attachments Table
CREATE TABLE IF NOT EXISTS todoAttachments (
    attachmentId TEXT NOT NULL,
    todoId TEXT NOT NULL,
    FOREIGN KEY (todoId) REFERENCES todo(id),
    FOREIGN KEY (attachmentId) REFERENCES attachments(path),
    UNIQUE(attachmentId, todoId)
);

-- Todo Custom Attributes Table
CREATE TABLE IF NOT EXISTS todoCustomAttributes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    value TEXT NOT NULL,
    todoId TEXT NOT NULL,
    FOREIGN KEY (todoId) REFERENCES todo(id)
);

-- Sharing Table
CREATE TABLE IF NOT EXISTS sharing (
    userId TEXT NOT NULL,
    todoId TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES user(username),
    FOREIGN KEY (todoId) REFERENCES todo(id),
    UNIQUE(todoId, userId)
);

-- Refresh Tokens Table
CREATE TABLE IF NOT EXISTS refreshTokens (
    id TEXT PRIMARY KEY,
    token TEXT NOT NULL,
    userId TEXT NOT NULL,
    expiresAt TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    revoked INTEGER DEFAULT 0,
    FOREIGN KEY (userId) REFERENCES user(username)
);
