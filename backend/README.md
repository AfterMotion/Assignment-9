# Backtrack Backend API

Express + TypeScript + Prisma backend for the Backtrack Lost & Found Registry.

## Endpoints

- `GET /api/health` Server health check
- `POST /api/auth/register` Register a new account
- `POST /api/auth/login` Authenticate with username or email
- `GET /api/auth/me` Fetch authenticated user profile
- `PATCH /api/auth/profile` Update username, email, phone, and bio
- `POST /api/auth/change-password` Change password
- `GET /api/lost-items` List lost items with category, location, status, and keyword filters
- `GET /api/lost-items/mine` List lost items posted by current user
- `GET /api/lost-items/:id` Get single lost item and potential matches
- `POST /api/lost-items` Create a lost item report
- `PATCH /api/lost-items/:id` Edit report or mark as Found
- `DELETE /api/lost-items/:id` Delete lost item report
- `GET /api/found-items` List found items with filters
- `GET /api/found-items/mine` List found items and incoming claims for current user
- `GET /api/found-items/:id` Get found item details and claims (if finder/admin)
- `POST /api/found-items` Create a found item report
- `PATCH /api/found-items/:id` Edit report or update owner verification status
- `DELETE /api/found-items/:id` Delete found item report
- `GET /api/claims/mine` List claim requests submitted by current user
- `POST /api/claims/found-item/:foundItemId` Submit an ownership verification claim
- `PATCH /api/claims/:id/decision` Approve or reject a claim request
- `GET /api/admin/metrics` Website activity metrics (Admin only)
- `GET /api/admin/users` List and filter user accounts (Admin only)
- `PATCH /api/admin/users/:id/status` Activate or deactivate a user account (Admin only)
- `POST /api/upload/imgbb` Upload image via ImgBB or local fallback
