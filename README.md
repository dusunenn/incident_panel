# Incident Manager

Real-time incident management panel similar to PagerDuty/Statuspage.

## Features

- Real-time incident tracking with WebSocket updates
- Service status monitoring (operational, degraded, partial/major outage)
- Live activity logs
- Alert management (Go microservice)
- Dark mode professional UI
- Charts and visualizations (incident trends, severity breakdown)
- Filtering and search

## Tech Stack

### Backend
- **Node.js + Express** - Main API server
- **Go** - Alerter microservice
- **PostgreSQL** - Incident and service data
- **Redis** - Live logs and alerts storage
- **WebSocket** - Real-time updates

### Frontend
- **Next.js 14** - React framework
- **TailwindCSS** - Styling
- **Recharts** - Data visualization

## Getting Started

### Prerequisites
- Node.js 20+
- Go 1.21+
- PostgreSQL 15+
- Redis 7+

### Quick Start with Docker

```bash
docker-compose up --build
```

Access the app at http://localhost:3000

### Manual Development Setup

1. Start databases:
```bash
docker-compose up postgres redis -d
```

2. Create database and run migrations:
```bash
createdb -U postgres incidents
psql -U postgres -d incidents -f backend/node/migrations/001_incidents.sql
psql -U postgres -d incidents -f backend/node/migrations/002_services.sql
```

3. Start Node API:
```bash
cd backend/node
cp .env.example .env
npm install
npm run dev
```

4. Start Go Alerter:
```bash
cd backend/go
go run ./cmd/alerter
```

5. Start Frontend:
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## API Endpoints

### Node API (port 3001)

**Incidents**
- `GET /api/incidents` - List all incidents
- `POST /api/incidents` - Create incident
- `GET /api/incidents/:id` - Get incident by ID
- `PUT /api/incidents/:id` - Update incident
- `DELETE /api/incidents/:id` - Delete incident

**Services**
- `GET /api/services` - List all services
- `POST /api/services` - Create service
- `PATCH /api/services/:id/status` - Update service status

**Logs**
- `GET /api/logs` - Get recent activity logs

**WebSocket** - Connect to `ws://localhost:3001` for real-time updates

### Go Alerter (port 3002)

- `GET /api/alerts` - List all alerts
- `POST /api/alerts` - Create alert
- `DELETE /api/alerts/:id` - Delete alert

## Environment Variables

### Node API
```
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=incidents
DB_USER=postgres
DB_PASS=postgres
REDIS_URL=redis://localhost:6379
```

### Go Alerter
```
GO_PORT=3002
REDIS_URL=redis://localhost:6379
```

### Frontend
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_GO_API_URL=http://localhost:3002
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## Project Structure

```
incident-manager/
├── backend/
│   ├── node/                 # Node.js API
│   │   ├── src/
│   │   │   ├── models/       # Database models
│   │   │   ├── routes/       # API routes
│   │   │   ├── db.js         # PostgreSQL connection
│   │   │   ├── redis.js      # Redis connection
│   │   │   └── websocket.js  # WebSocket server
│   │   ├── migrations/       # SQL migrations
│   │   └── Dockerfile
│   └── go/                   # Go Alerter service
│       ├── cmd/alerter/      # Main entry point
│       ├── internal/
│       │   ├── handler/      # HTTP handlers
│       │   └── service/      # Business logic
│       └── Dockerfile
├── frontend/                 # Next.js frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks
│   │   ├── pages/            # Next.js pages
│   │   └── services/         # API services
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```
