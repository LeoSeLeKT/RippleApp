# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

## Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start the development server
npm run start:dev
```

The backend will run on `http://localhost:3001`

### 2. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## First Steps

1. Open your browser and go to `http://localhost:3000`
2. You'll be redirected to the login page
3. Click "Sign up" to create a new account
4. Fill in the registration form:
   - Username (required)
   - Email (required)
   - Display Name (optional, defaults to username)
   - Password (required, minimum 6 characters)
5. After registration, you'll be automatically logged in and redirected to the feed

## Features to Try

### Core Features
- ✅ Create posts with text and optional images (via URL)
- ✅ View your feed (posts from users you follow + your own posts)
- ✅ Like posts (click the heart icon)
- ✅ Retweet posts (click the retweet icon)
- ✅ Comment on posts (click the comment icon)
- ✅ View your profile and other users' profiles
- ✅ Follow/unfollow users

### Bonus Features
- ✅ Dark/Light theme toggle (click the sun/moon icon in the navbar)
- ✅ Infinite scroll pagination (click "Load More" button)
- ✅ Image uploads via URL
- ✅ Comments system
- ✅ Follow/unfollow functionality

## API Endpoints

The backend provides a RESTful API. All endpoints (except auth) require JWT authentication.

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/validate` - Validate JWT token

### Posts
- `GET /posts/feed` - Get user's feed
- `GET /posts` - Get all posts (with optional userId filter)
- `POST /posts` - Create a new post
- `POST /posts/:id/like` - Like/unlike a post
- `POST /posts/:id/retweet` - Retweet/unretweet a post

### Users
- `GET /users/profile` - Get current user profile
- `GET /users/:id` - Get user by ID

### Comments
- `POST /comments` - Create a comment
- `GET /comments/post/:postId` - Get comments for a post

### Follows
- `POST /follows/:userId` - Follow a user
- `DELETE /follows/:userId` - Unfollow a user
- `GET /follows/:userId/status` - Check if following a user

## Database

The app uses SQLite for simplicity. The database file (`ripple.db`) will be created automatically in the backend directory when you first run the server.

**Note:** In production, you should:
- Use a more robust database (PostgreSQL, MySQL, etc.)
- Enable migrations instead of `synchronize: true`
- Use environment variables for sensitive configuration

## Troubleshooting

### Backend won't start
- Make sure port 3001 is not in use
- Check that all dependencies are installed (`npm install`)
- Verify Node.js version is 18+

### Frontend won't start
- Make sure port 3000 is not in use
- Check that all dependencies are installed (`npm install`)
- Make sure the backend is running first

### Authentication issues
- Clear browser localStorage
- Make sure the backend is running on port 3001
- Check browser console for errors

### CORS errors
- Ensure backend CORS is configured for `http://localhost:3000`
- Check that both servers are running

## Development Tips

1. **Database Reset**: Delete `backend/ripple.db` to reset the database
2. **Theme Testing**: Use the theme toggle in the navbar to test both light and dark modes
3. **Multiple Users**: Open an incognito window to test with multiple accounts
4. **API Testing**: Use tools like Postman or curl to test API endpoints directly

## Next Steps

- Add file upload for images (currently only URLs are supported)
- Implement real-time notifications
- Add search functionality
- Implement hashtags and mentions
- Add post editing
- Add user settings page

Enjoy building with Ripple! 🌊

