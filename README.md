# YBD Shoes Footwear Management System

A modern web application for managing footwear inventory, orders, and sales.

## Technologies

- React 18
- Vite
- TypeScript
- Redux Toolkit
- Material UI
- Docker
- GitLab CI/CD

## Environment Setup

Create a `.env` file in the root of the project based on `.env.example`:

```
# API Base URL - Used for API requests
VITE_API_URL=http://localhost:3000/api

# WebSocket URL - Used for real-time communication
VITE_WS_URL=ws://localhost:3000/api/ws
```

## Development

### Running Locally

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

### Running with Docker

1. Build and start the containers:
   ```
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. Access the application at `http://localhost:8080`

3. To stop the containers:
   ```
   docker-compose -f docker-compose.dev.yml down
   ```

## Production Deployment

### Manual Deployment

1. Build the production image:
   ```
   docker build -t fe-ybds:latest .
   ```

2. Run the production container:
   ```
   docker-compose -f docker-compose.prod.yml up -d
   ```

### GitLab CI/CD

The project includes GitLab CI/CD configuration for automated deployment:

1. Set the required environment variables in GitLab:
   - `VITE_API_URL`: Backend API URL
   - `VITE_WS_URL`: WebSocket URL
   - `GITLAB_REGISTRY`: GitLab container registry URL
   - `REACT_APP_DOCKER_IMAGE`: Docker image name
   - `REACT_APP_PIPELINE_NUMBER`: Version/build number
   - SSH credentials for deployment

2. Deploy to product: Trigger the `deploy_staging` job manually from GitLab's CI/CD pipelines

3. Deploy to production: Trigger the `deploy_production` job manually from GitLab's CI/CD pipelines

## Removing Legacy Services

The `/public/services` folder contains legacy service modules that can be safely removed as the application now uses Redux RTK Query for API calls.

## Features

- **Authentication**: Login and registration with JWT token-based authentication
- **Dashboard**: Overview of business metrics and recent activities
- **Products Management**: Create, view, edit, and delete products with inventory and price management
- **Orders Management**: Track and manage customer orders with status updates
- **User Management**: Admin panel for managing users and their roles
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React with TypeScript
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router
- **Form Handling**: Formik with Yup validation
- **API Communication**: Axios
- **State Management**: Local state (prepared for Redux/RTK Query integration)

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd fe-ybds
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── auth/         # Authentication related components
│   ├── common/       # Common components used across the app
│   ├── dashboard/    # Dashboard specific components
│   ├── products/     # Product management components
│   ├── orders/       # Order management components
│   └── users/        # User management components
├── layouts/          # Page layouts
├── pages/            # Main page components
├── services/         # API services
├── hooks/            # Custom React hooks
├── store/            # State management (for future Redux/RTK Query)
├── utils/            # Utility functions
└── types/            # TypeScript type definitions
```

## API Integration

This frontend is designed to work with the YBDS API. The API endpoints are defined in the services directory and follow the structure outlined in the API documentation.

## Authentication Flow

1. User registers or logs in through the authentication pages
2. JWT token is stored in localStorage
3. Token is included in the Authorization header for all API requests
4. Protected routes check for authentication before rendering

## Future Enhancements

- Integration with Redux and RTK Query for state management
- WebSocket integration for real-time notifications
- Advanced filtering and search capabilities
- Reporting and analytics features
- Multi-language support

## License

[MIT License](LICENSE)
