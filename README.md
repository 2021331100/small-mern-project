# Note Project — MERN Stack

A small note/post sharing application with a React frontend and an Express backend. Users can create a post with an image and caption, while the feed displays saved posts. MongoDB stores post records and ImageKit is used to upload images.

## Features
- Create a post with an image and caption
- View the posts feed
- Store post metadata in MongoDB
- Upload image files through ImageKit
- React single-page frontend with routes for creating posts and viewing the feed

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Image storage:** ImageKit
- **File upload:** Multer

## Project Structure
```text
small-mern-project/
├── backend/
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── db/db.js
│       ├── models/post.model.js
│       └── services/storage.service.js
└── frontend/
    └── note-project/
        └── src/
            ├── App.jsx
            └── pages/
                ├── CreatePost.jsx
                └── Feed.jsx
```

## Requirements
- Node.js and npm
- MongoDB connection string
- ImageKit private API key

## Environment Variables
Copy the example files and fill in your own values. Never commit the copies.

```bash
cp backend/.env.example backend/.env
cp frontend/note-project/.env.example frontend/note-project/.env
```

| Variable | Where | Purpose |
| --- | --- | --- |
| `MongodbURI` | backend | MongoDB connection string |
| `IMAGEKITPRIVATEKEY` | backend | ImageKit private key |
| `CORS_ORIGIN` | backend | Address of the deployed frontend (comma-separated for several) |
| `TRUST_PROXY_HOPS` | backend | Set to `1` behind a hosting proxy |
| `VITE_API_URL` | frontend | Address of the deployed backend; read when the site is built |

## Run Locally
```bash
# Terminal 1: API on http://localhost:3000
cd backend
npm install
npm start

# Terminal 2: site on http://localhost:5173
cd frontend/note-project
npm install
npm run dev
```

Run the API tests with `cd backend && npm test`. They use a temporary in-memory database and a fake image store.

## API Routes
| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | API welcome message |
| GET | `/health` | 200 when the database is connected, otherwise 503 |
| GET | `/posts?page=1` | 20 posts per page, newest first, with `hasMore` |
| POST | `/create-post` | Multipart form with `image` (JPEG, PNG, GIF or WebP, up to 4 MB) and `caption` (up to 500 characters) |

## Deployment Notes
- Set `CORS_ORIGIN` on the backend and `VITE_API_URL` on the frontend, then redeploy both. Without them, the live site cannot reach the API.
- There are no user accounts: anyone who can reach the API can post. Each address is limited to 20 posts every 15 minutes, but add sign-in or moderation before promoting the site publicly.

## License
No explicit project license is currently documented. Add a license file if you intend to define reuse permissions.
