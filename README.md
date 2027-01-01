# Task Manager frontend

React and Vite frontend with React Router routes for authentication and task pages. Authentication uses the Express API; no task data or API responses are mocked.

## Run locally

From this directory, install dependencies with `npm install`, then start Vite with `npm run dev`.

## Routes

- `/login` — log in with an existing account
- `/register` — create an account
- `/tasks` — protected task dashboard placeholder
- `/tasks/new` — create task placeholder
- `/tasks/:id` — task details placeholder (for example, `/tasks/123`)
- `/tasks/:id/edit` — edit task placeholder (for example, `/tasks/123/edit`)

The navigation bar links to the main pages. `/` redirects to `/tasks`; unauthenticated users are redirected to `/login`.

`src/context/AuthContext.jsx` stores the signed-in user and JWT in local storage. `src/services/api.js` attaches the JWT to API requests and displays API error messages. Production requests use the deployed Render API by default; `VITE_API_BASE_URL` can override that origin. For local development, set `VITE_API_BASE_URL=http://localhost:3000` in `.env`; Vite proxies `/api` requests to that origin. The backend allows cross-origin requests from the deployed Vercel frontend.
