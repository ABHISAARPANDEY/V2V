# V2V Admin Web Panel

Admin web panel for the V2V Bluetooth Vehicle Registration & Unregistered Detection System.

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client

## Setup

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- Admin authentication
- Dashboard with overview statistics
- Detection list and detail views
- Status management for detections
- Responsive design

## Pages

- `/login` - Admin login page
- `/dashboard` - Main dashboard with statistics and recent detections
- `/detections/[id]` - Detailed view of a specific detection

