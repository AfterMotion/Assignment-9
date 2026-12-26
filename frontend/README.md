# Backtrack Frontend

Next.js 15 App Router frontend for the Backtrack Lost & Found Registry.

## Scripts

- `npm run dev` Start development server on port 3000
- `npm run build` Create production build
- `npm run start` Serve production build on port 3000
- `npm run lint` Run Next.js ESLint checks

## Routes

- `/` Landing page with hero actions, active found intake, 5 recent lost items, About section, reunion stories, and reporting tips
- `/posts` Searchable and filterable directory of lost and found posts
- `/about` Mission, verification workflow, and team overview
- `/login` & `/register` User authentication
- `/report-lost` & `/report-found` Item submission forms with ImgBB upload support
- `/lost-items/[id]` & `/found-items/[id]` Full item detail, status controls, and ownership claim submission/review
- `/profile` User account settings, claim requests, lost items, and found items management
- `/change-password` Password update page
- `/admin` Administrator activity metrics and user management dashboard
- `/terms` & `/privacy` Terms of Use and Privacy Policy
