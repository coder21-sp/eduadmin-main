# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

EduAdmin is a Node.js/Express backend API for an online course platform (LMS). It uses MongoDB with Mongoose ODM, JWT authentication, and Joi validation. The API is versioned under `/api/v1`.

## Commands

- **Dev server**: `npm run dev` (uses nodemon, runs on port 5000)
- **Production**: `npm start`
- **Seed database**: `npm run seed` (clears all data and creates test users/courses)
- **Run all tests**: `npm test` (Jest with coverage)
- **Run a single test**: `npx jest path/to/test.js`
- **Lint**: `npm run lint`
- **Lint fix**: `npm run lint:fix`

Requires Node.js 18+ and a running MongoDB instance. Copy `env.example` to `.env` before running.

## Architecture

The codebase follows a strict layered architecture: **Routes → Middleware → Controllers → Services → Models → MongoDB**.

Each layer has a single responsibility:
- **Routes** (`src/routes/`): Define endpoints and chain middleware. Module/lesson/review routes are nested under course routes in `course.routes.js`.
- **Middleware** (`src/middleware/`): Auth (`authenticate`, `optionalAuth`, `authorize`, `isAdmin`, `isInstructorOrAdmin`, `isOwnerOrAdmin`), validation via `validate(schema)`, error handling (`errorConverter` → `errorHandler`), and rate limiting.
- **Controllers** (`src/controllers/`): Extract request data, call the corresponding service, and return responses via `ApiResponse` helper. All controller methods are wrapped in `catchAsync` to forward errors automatically.
- **Services** (`src/services/`): All business logic lives here. Services throw `ApiError` instances for error cases. Services call models directly.
- **Models** (`src/models/`): Mongoose schemas with pre-save hooks, instance methods, statics, and virtuals. Models do not call services.

Each layer has an `index.js` barrel file that re-exports all modules. Always import from the barrel (e.g., `const { courseService } = require('../services')`).

## Key Patterns

### Error Handling
- Throw `ApiError` static methods: `ApiError.badRequest()`, `.unauthorized()`, `.forbidden()`, `.notFound()`, `.conflict()`, `.internal()`.
- The `errorConverter` middleware normalizes all errors (Mongoose validation, CastError, duplicate key 11000, JWT errors) into `ApiError` format.
- Response shape: `{ success: true/false, message, data?, meta?, errors? }`.

### Request Validation
- Every route uses `validate(schema)` middleware with Joi schemas from `src/validations/`.
- Schemas validate `params`, `query`, and/or `body`. Use `objectId` custom validator for MongoDB IDs.
- Common validators (pagination, password, email) are in `common.validation.js`.

### Authentication & Authorization
- JWT tokens: access token (short-lived) + refresh token (long-lived). Token `sub` claim holds the user ID.
- `authenticate` middleware attaches `req.user`. `optionalAuth` attaches user if token present but doesn't fail.
- Role-based: three roles — `admin`, `instructor`, `student`. Ownership checks happen in service layer.

### API Responses
- Use `ApiResponse.success(res, statusCode, message, data)` for single results.
- Use `ApiResponse.paginated(res, data, pagination, message)` for list endpoints.
- Pagination uses `getPagination(query)` and `getPaginationResult(page, limit, total)` from `src/utils/pagination.js`.

### Data Relationships
- **Course** → has many **Modules** (virtual, ordered by `order` field) → each has many **Lessons**.
- **Course** has an `instructor` (User ref) and `category` (Category ref).
- **Enrollment** links a student to a course. **Progress** tracks per-lesson completion within an enrollment.
- **Review** is tied to a course and student, with optional instructor response.
- Course slug is auto-generated from title via pre-save hook with timestamp suffix.

### Configuration
- All config is centralized in `src/config/index.js`, reading from `.env` with defaults.
- Database connection is in `src/config/database.js`.

## Conventions

- Use `catchAsync` wrapper for all async controller/middleware functions instead of try-catch.
- Models use `timestamps: true` for automatic `createdAt`/`updatedAt`.
- Password field has `select: false` on the User model; must explicitly select it when needed.
- File uploads go to the `uploads/` directory; max size configured via `MAX_FILE_SIZE` env var.
- Deletion of a course cascades: deletes its modules and lessons in the service layer.
- Use `path.join()` for all file paths (cross-platform compatibility).
