# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YBD Shoes Footwear Management System - A React-based inventory and order management application with TypeScript, Material-UI, and Redux Toolkit.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Preview production build locally
npm run preview

# Docker development
docker-compose -f docker-compose.dev.yml up

# Docker production build
docker-compose -f docker-compose.prod.yml up
```

## Architecture Overview

### State Management
- **Redux Toolkit + RTK Query**: Primary state management in `src/store/`
  - Feature-based slices in `src/store/features/`
  - Base API configuration with JWT authentication in `src/store/baseApi.ts`
  - Use RTK Query for all API calls, not axios directly
  - Tag-based cache invalidation is configured

### Component Organization
- **Feature-based structure** in `src/components/`:
  - `auth/` - Authentication components
  - `products/` - Product management
  - `orders/` - Order management
  - `users/` - User management
  - `dashboard/` - Dashboard components
  - `common/` - Shared components (ProtectedRoute, LogoutButton)

### API Integration Pattern
- All API calls go through RTK Query endpoints defined in `src/store/features/*/Api.ts`
- JWT token is automatically injected via `prepareHeaders` in baseApi
- API base URL from `VITE_API_URL` environment variable
- Response types should be defined in corresponding feature files

### Routing
- React Router v7 with protected routes
- Routes defined in `src/App.tsx`
- Use `ProtectedRoute` component for authenticated pages

### UI Framework
- Material-UI (MUI) v6 with Emotion styling
- Consistent use of MUI components throughout
- Theme context available in `src/contexts/ThemeContext.tsx`

## Key Technical Decisions

1. **No Direct API Calls**: Always use RTK Query endpoints, never call axios directly
2. **TypeScript Strict Mode**: All new code must pass strict TypeScript checks
3. **Feature-First Organization**: Group related components, state, and logic by feature
4. **Material-UI Components**: Use MUI components for consistency, avoid custom styling when possible
5. **Form Handling**: Use Formik with Yup validation for complex forms

## Environment Variables

Required in `.env`:
- `VITE_API_URL` - Backend API endpoint
- `VITE_WS_URL` - WebSocket URL (feature disabled but infrastructure exists)
- `VITE_BASE_URL` - Base application URL

## Important Notes

- **WebSocket**: Infrastructure exists but currently disabled. Check `src/contexts/WebSocketContext.tsx` before enabling
- **Legacy Code**: `/public/services` folder is deprecated - do not use or modify
- **Testing**: No test framework currently configured - would need setup before writing tests
- **File Uploads**: Use react-dropzone component for file uploads, especially for product images

## Common Patterns

### Adding a New API Endpoint
1. Add endpoint to appropriate API file in `src/store/features/*/Api.ts`
2. Use builder.query for GET, builder.mutation for POST/PUT/DELETE
3. Define proper TypeScript types for request/response
4. Use tag invalidation for cache updates

### Creating Protected Pages
1. Wrap route component with `ProtectedRoute`
2. Page component should use `MainLayout` as wrapper
3. Check authentication state from Redux store

### Form Implementation
1. Use Formik for form state management
2. Define Yup schema for validation
3. Use MUI form components (TextField, Select, etc.)
4. Handle API errors and display using MUI Alert/Snackbar