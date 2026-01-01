# Ripple

A full-stack social media application inspired by Twitter. Share posts (called "Ripples"), 
like and retweet content, follow interesting people, and discover new connections.

## Technologies Used

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (State management)
- Axios (HTTP client)
- next-themes (Theme management)

**Backend:**
- NestJS
- TypeScript
- TypeORM (ORM)
- SQLite (Database)
- JWT (Authentication)
- Passport (Authentication strategies)
- bcrypt (Password hashing)
- Multer (File uploads)

## Architecture Overview

Ripple follows a clean separation between frontend and backend:

**Backend (NestJS):**
- Modular architecture with feature-based modules (Auth, Users, Posts, Comments, Follows, Bookmarks, Notifications, Upload)
- RESTful API endpoints
- JWT-based authentication
- TypeORM for database operations
- SQLite database for development

**Frontend (Next.js):**
- App Router architecture
- Client-side state management with Zustand
- Server-side rendering capabilities
- Responsive design with Tailwind CSS
- Dark/light theme support

**Key Features:**
- User authentication and authorization
- Post creation with image uploads
- Like, retweet, and comment functionality
- Follow/unfollow system
- Real-time notifications
- Infinite scroll feed
- Bookmark system
- Quote Ripples
- Streak counter for daily posting

## Running the Project Locally

### Prerequisites
- Node.js 18+ and npm
- Two terminal windows

### Step 1: Start the Backend

Open your first terminal and navigate to the backend directory:

```bash
cd backend
npm install
npm run start:dev
```

The backend API will be running on `http://localhost:3001`

### Step 2: Start the Frontend

Open a second terminal (keep the first one running) and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be running on `http://localhost:3000`

### Step 3: Access the Application

Navigate to **http://localhost:3000** in your browser. Create an account to get started.

### Available Commands

**Backend:**
```bash
npm run start:dev    # Start development server (auto-reload)
npm run build        # Build for production
npm run start:prod   # Start production server
```

**Frontend:**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Check code quality
```

### Troubleshooting

**Port already in use?**
- Backend: Change the port in `backend/src/main.ts` (default: 3001)
- Frontend: Run `npm run dev -- -p 3002` to use a different port

**Database issues?**
- Delete `backend/ripple.db` and restart the backend - it will create a fresh database

**Module not found?**
- Make sure you've run `npm install` in both `backend/` and `frontend/` directories

## Project Structure

```
RippleApp/
├── backend/
│   └── src/
│       ├── auth/          # Authentication module
│       ├── users/         # User management
│       ├── posts/         # Posts, likes, retweets
│       ├── comments/      # Comments on posts
│       ├── follows/       # Follow/unfollow system
│       ├── bookmarks/     # Bookmark functionality
│       ├── notifications/ # Notification system
│       └── upload/        # File upload handling
│
└── frontend/
    ├── app/              # Next.js app router pages
    ├── components/       # React components
    ├── lib/              # Utilities and API client
    └── store/            # Zustand stores
```

## License

MIT License
