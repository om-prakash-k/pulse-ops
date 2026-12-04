# PulseOps

### Service Intelligence Dashboard

Transform service usage data into operational decisions.

PulseOps is a modern, interactive service intelligence dashboard designed to help operations teams understand service performance, identify potential issues and make informed decisions through clear visualisations and actionable insights.

Built around a 30-day service usage dataset covering eight services, PulseOps focuses on making operational information accessible within minutes.

---

## Overview

Operations teams need to understand more than just raw numbers. They need to identify changes, compare services and quickly recognise areas that require attention.

PulseOps aims to provide a unified view of:

- Service request volumes and traffic patterns.
- Error rates and service reliability.
- Response latency and performance trends.
- Service-level comparisons.
- Automatically identified performance observations.
- Data quality issues and inconsistencies.

The primary goal is to turn imperfect usage data into a clear, decision-oriented dashboard.

## Key Features

### Dashboard
- Operational KPI summaries.
- Interactive service performance charts.
- Service-level comparisons.
- Service health overview.
- Data quality indicators.

### Filtering and Exploration
- Filter by individual service.
- Date range selection.
- Custom date filtering.
- Search services.
- Sort services by relevant metrics.
- Reset and manage active filters.

### Operational Insights
- Identify services showing performance degradation.
- Highlight unusual metric changes.
- Compare current and previous periods where supported.
- Provide contextual observations backed by actual dataset values.

### Responsive Experience
- Desktop-first dashboard layout.
- Tablet and mobile-friendly interfaces.
- Responsive charts, filters and service details.

## Design Direction

PulseOps follows a modern, futuristic enterprise SaaS design language.

- Dark navy visual foundation.
- Cyan, blue and violet accent colours.
- Subtle glassmorphism and glossy surfaces.
- Atmospheric animated ECG-inspired background.
- Structured dashboard layout.
- Consistent spacing and typography.
- Accessible contrast and responsive components.

The visual design prioritises readability and useful interactions over unnecessary decoration.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Backend | Node.js + Express |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui + Radix UI |
| Charts | Apache ECharts |
| Icons | Lucide React |
| Validation | Zod |
| Testing | Vitest, Supertest, React Testing Library |
| Code Quality | ESLint + Prettier |
| Git Hooks | Husky + lint-staged |
| Commit Convention | Commitlint |

The application uses a lightweight full-stack architecture without introducing unnecessary infrastructure.

## Architecture

PulseOps separates frontend presentation, backend API handling and business logic.

### Frontend

- Pages and layouts
- Reusable UI components
- Feature modules
- API client and network layer
- Data transformation and presentation
- Centralised validation and types

### Backend

- Routes
- Controllers
- Services
- Repositories
- Data normalisation
- Metric aggregation
- Validation and error handling

### Data Flow

    Usage JSON Dataset
           |
           v
    Backend Repository
           |
           v
    Data Normalisation
           |
           v
    Business Services
           |
           v
    REST API
           |
           v
    Frontend API Client
           |
           v
    Dashboard Components

The API uses snake_case field naming. The frontend network layer handles explicit conversion between API and application naming conventions.

## Project Structure

    pulseops/
    |
    ├── apps/
    |   ├── web/
    |   |   └── src/
    |   |       ├── app/
    |   |       ├── components/
    |   |       ├── features/
    |   |       ├── hooks/
    |   |       ├── lib/
    |   |       ├── services/
    |   |       ├── types/
    |   |       └── styles/
    |   |
    |   └── api/
    |       └── src/
    |           ├── config/
    |           ├── controllers/
    |           ├── middleware/
    |           ├── repositories/
    |           ├── routes/
    |           ├── services/
    |           ├── utils/
    |           └── validators/
    |
    ├── data/
    |   └── service-usage.json
    |
    ├── docs/
    |   ├── architecture/
    |   ├── design/
    |   |   └── ui/
    |   └── development/
    |
    ├── package.json
    ├── README.md
    └── .gitignore

The structure may evolve as implementation progresses, while preserving clear separation of responsibilities.

## Getting Started

### Prerequisites

- Node.js LTS
- npm
- Git

### Installation

Clone the repository:

    git clone https://github.com/<your-username>/pulseops.git

Navigate to the project:

    cd pulseops

Install dependencies:

    npm install

### Environment Configuration

Create the required environment files based on the provided `.env.example` files.

Do not commit environment-specific secrets.

### Run the Application

Start the frontend and backend together:

    npm run dev

The exact development URLs will be documented once the application configuration is finalised.

## Development Standards

The project follows these development practices:

- TypeScript strict mode.
- Clear separation of application layers.
- Reusable and maintainable components.
- Centralised data transformation.
- Consistent API contracts.
- Input validation where required.
- ESLint and Prettier enforcement.
- Conventional commit messages.
- Automated quality checks through Git hooks.
- Responsive and accessible UI development.

## Data Handling

The application works with a JSON-based service usage dataset.

Data processing focuses on:

- Handling missing and invalid values.
- Detecting duplicate records where applicable.
- Consistent date and numeric parsing.
- Accurate metric aggregation.
- Explicit treatment of incomplete data.
- Transparent reporting of data quality issues.

All dashboard metrics and insights must be derived from the actual dataset rather than hardcoded demonstration values.

## Testing

Testing will cover important application behaviour, including:

- Data normalisation.
- Metric calculations.
- Invalid and incomplete records.
- API responses.
- Filtering and sorting.
- Frontend interactions.

Automated checks will be integrated into the development workflow.

## Deployment

The application is designed to support free-tier deployment where available.

The deployment approach will prioritise:

- Simple production builds.
- Minimal infrastructure.
- Environment-based configuration.
- Reliable API and frontend hosting.
- No unnecessary database or container dependencies.

## Future Enhancements

Potential future improvements include:

- Additional service-level metrics.
- Advanced anomaly detection.
- Configurable operational thresholds.
- Historical performance comparisons.
- Exportable operational reports.
- Authentication and role-based access when required.
- Additional data source integrations.

These are expansion possibilities, not requirements for the initial implementation.

## License

This project is licensed under the MIT License.

---

**PulseOps — Service Intelligence. Decisions made clearer.**
