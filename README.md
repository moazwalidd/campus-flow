# Campus Flow – Student Productivity Platform

A React web app that helps university students organize their courses, manage academic tasks, track deadlines and monitor their progress.

## How to run

You need **Node.js 18 or newer**.

```bash
npm install
npm run dev
```

`npm run dev` starts two things at the same time:

| What | URL |
|---|---|
| React app (Vite) | http://localhost:5173 |
| REST API (json-server, data in `db.json`) | http://localhost:3001 |

You can also run them separately: `npm run server` for the API and `npm run client` for the React app.

## Tech stack

- **React 18** (function components and hooks)
- **React Router v6** for routing, including dynamic routes and a 404 page
- **Axios** for every API call (GET, POST, PUT, PATCH, DELETE)
- **Context API** for the theme (light/dark) and toast notifications
- **json-server** as a real REST API backed by `db.json`

## Pages and routes

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/courses` | Courses list (add / edit / delete / search / sort) |
| `/courses/:id` | Course details and the course's tasks |
| `/tasks` | Tasks list (add / edit / delete / search / filter / sort) |
| `/tasks/:id` | Task details and status update |
| `/profile` | Profile & settings (edit profile, choose theme) |
| `*` | Not Found (404) |

## Project structure

```
src/
├── api/            Axios instance + one file per resource (courses, tasks, profile)
├── context/        ThemeContext (light/dark) and ToastContext (success/error messages)
├── hooks/          useFetch: custom hook for data, loading and error states
├── utils/          constants (statuses, priorities) and helpers (dates, sorting)
├── components/
│   ├── layout/     Layout + Sidebar (shared on all pages)
│   ├── common/     Reusable UI: Modal (Portal), ConfirmModal, PageHeader, Badges,
│   │               StatCard, ProgressBar, FormField, Loading / Error / Empty states
│   ├── courses/    CourseCard, CourseForm
│   ├── tasks/      TaskItem, TaskForm, TaskFilters, StatusSelect
│   └── profile/    ProfileForm
├── pages/          The 7 pages above
├── App.jsx         All routes
└── main.jsx        Entry point (Router + Context providers)
```

## Where each requirement is implemented

| Requirement | Where |
|---|---|
| Dashboard: totals, stats by status, upcoming deadlines, recently updated, navigation | `pages/Dashboard.jsx` |
| Courses CRUD + details + course tasks | `pages/CoursesList.jsx`, `pages/CourseDetails.jsx`, `api/coursesApi.js` |
| Tasks CRUD + details + status update | `pages/TasksList.jsx`, `pages/TaskDetails.jsx`, `api/tasksApi.js` |
| Search by title, filter by status, priority and course, sort by due date or priority, combined filters | `pages/TasksList.jsx`, `components/tasks/TaskFilters.jsx`, `utils/helpers.js` (`sortTasks`) |
| Profile edit + theme preference | `pages/Profile.jsx`, `context/ThemeContext.jsx` |
| Axios with GET / POST / PUT / PATCH / DELETE | `api/` folder |
| Loading, error and success states | `components/common/StateViews.jsx`, `hooks/useFetch.js`, `context/ToastContext.jsx` |
| Data consistency after operations | Local state is updated with the API response; deleting a course also deletes its tasks |
| React Router, dynamic routes, Not Found | `App.jsx`, `pages/NotFound.jsx` |
| Hooks and Context | `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, and the custom hook `useFetch` |
| **Bonus:** Portal confirmation modal | `components/common/Modal.jsx` (`createPortal`), `components/common/ConfirmModal.jsx` |
| **Bonus:** `useRef` auto-focus | `CourseForm`, `TaskForm`, `ProfileForm`, `ConfirmModal` |
| Responsive UI | `index.css` (media queries; the sidebar becomes a slide-in menu on mobile) |
