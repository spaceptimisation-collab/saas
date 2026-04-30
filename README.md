# CourseHub — SaaS Course Management Platform

A full-featured SaaS application for online course management and learning.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Radix UI
- **Database**: SQLite via Prisma ORM (swap to PostgreSQL for production)
- **Auth**: NextAuth.js v5 (credentials provider, JWT sessions)
- **File uploads**: Local filesystem (`/public/uploads/`)

## Features

### For Students
- Browse and search courses by title, level, and tags
- View course details and lesson curriculum
- Enroll in free courses in one click
- Access lesson content: videos, PDFs, audio, images, documents
- Track progress per lesson with completion marks
- Personal dashboard showing enrolled courses and progress

### For Admins & Instructors
- Admin dashboard with platform statistics
- Full course CRUD (create, edit, publish, archive, delete)
- Lesson manager: add/remove lessons and attach content per lesson
- Bulk file upload via drag-and-drop (Content Import page)
- User management: view all users, change roles

### Technical
- Role-based access control (ADMIN, INSTRUCTOR, STUDENT)
- Protected routes via Next.js middleware
- RESTful API routes with Zod validation
- Secure password hashing with bcrypt
- File type validation and size limits (100MB max)

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your values

# Push database schema
npm run db:push

# Seed demo data
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts

| Role       | Email                              | Password    |
|------------|------------------------------------|-------------|
| Admin      | admin@courseplatform.com           | admin123!   |
| Instructor | instructor@courseplatform.com      | admin123!   |
| Student    | student@courseplatform.com         | student123! |

## Project Structure

```
app/
  (auth pages)    login/, register/
  admin/          Admin dashboard, courses, users, content import
  courses/        Public course browser + detail pages
  courses/[slug]/[lessonId]/  Lesson viewer
  dashboard/      Student learning dashboard + profile
  api/            REST API routes
components/
  ui/             Reusable UI primitives (Button, Card, Badge, etc.)
  admin/          Admin-specific components
  content-viewer  Multi-type content renderer
lib/
  auth.ts         NextAuth config
  prisma.ts       Prisma client singleton
  utils.ts        Helpers
prisma/
  schema.prisma   Database schema
  seed.ts         Demo data seeder
```

## Deployment

1. Set `DATABASE_URL` to a PostgreSQL connection string
2. Set `NEXTAUTH_SECRET` to a secure 32+ character string
3. Set `NEXTAUTH_URL` to your production domain
4. For file storage at scale, replace local uploads with S3/Cloudflare R2
5. Run `npm run build && npm start`
