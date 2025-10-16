# Headless CMS

A powerful, dynamic headless content management system built with Next.js, Supabase, and Cloudinary.

## Features

- **Dynamic Collections**: Create custom content types with flexible field definitions
- **REST APIs**: Automatically generated endpoints for all your content
- **Role-Based Access**: Secure authentication with admin, editor, and viewer roles
- **Media Management**: Integrated Cloudinary support for image and video uploads
- **Modern UI**: Clean, responsive admin dashboard built with Tailwind CSS and shadcn/ui

## Tech Stack

- **Framework**: Next.js 13 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT-based sessions with role-based access control
- **Media Storage**: Cloudinary
- **UI**: Tailwind CSS + shadcn/ui
- **Validation**: Zod + React Hook Form

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project
- A Cloudinary account (for media uploads)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables in `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key
```

3. The database schema has already been created. You're ready to create your first admin user.

### Creating the First Admin User

Use the seed API endpoint to create your first admin user:

```bash
curl -X POST http://localhost:3000/api/seed-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "your-secure-password",
    "name": "Admin User",
    "secret": "cms-seed-2024"
  }'
```

Or use the API endpoint from your browser console, Postman, or any HTTP client.

### Running the Application

Start the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the home page.

Visit [http://localhost:3000/admin/login](http://localhost:3000/admin/login) to access the admin dashboard.

## Usage Guide

### 1. Configure Cloudinary

1. Go to Settings in the admin dashboard
2. Add your Cloudinary credentials:
   - Cloud Name
   - API Key
   - API Secret
3. Save the settings

### 2. Create Collections

Collections define your content structure:

1. Go to Collections
2. Click "New Collection"
3. Add a name and slug
4. Add fields with different types:
   - Text
   - Textarea
   - Number
   - Boolean
   - Image
   - Date
   - Rich Text
5. Mark fields as required if needed
6. Save the collection

### 3. Add Content

1. Go to Content
2. Select a collection
3. Click "New Entry"
4. Fill in the form based on your collection schema
5. Set the status (Draft, Published, or Archived)
6. Save the entry

### 4. Upload Media

1. Go to Media
2. Click "Upload Media"
3. Select your file
4. Add optional folder and tags
5. Upload

### 5. Manage Users

(Admin only)

1. Go to Users
2. Click "New User"
3. Set their role:
   - **Admin**: Full access to everything
   - **Editor**: Can create/edit content and upload media
   - **Viewer**: Read-only access

## API Endpoints

All API endpoints are automatically available at `/api/*`:

### Authentication

- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/register` - Register new user
- `GET /api/auth/session` - Get current session

### Collections

- `GET /api/collections` - List all collections
- `POST /api/collections` - Create a collection (admin only)
- `GET /api/collections/[id]` - Get a specific collection
- `PUT /api/collections/[id]` - Update a collection (admin only)
- `DELETE /api/collections/[id]` - Delete a collection (admin only)

### Content

- `GET /api/content?collection_id=[id]` - List content for a collection
- `POST /api/content` - Create content entry
- `GET /api/content/[id]` - Get a specific content entry
- `PUT /api/content/[id]` - Update content entry
- `DELETE /api/content/[id]` - Delete content entry

### Media

- `GET /api/media` - List all media files
- `POST /api/media` - Upload a media file
- `DELETE /api/media/[id]` - Delete a media file

### Settings

- `GET /api/settings` - Get all settings
- `PUT /api/settings` - Update settings (admin only)

### Users

- `GET /api/users` - List all users (admin only)
- `POST /api/users` - Create a user (admin only)
- `PUT /api/users/[id]` - Update a user
- `DELETE /api/users/[id]` - Delete a user (admin only)

## Example: Fetching Content from Frontend

```javascript
// Fetch all collections
const collections = await fetch('http://localhost:3000/api/collections').then(r => r.json());

// Fetch content for a specific collection
const content = await fetch(`http://localhost:3000/api/content?collection_id=YOUR_COLLECTION_ID&status=published`)
  .then(r => r.json());

// Access the data
console.log(content.data.items);
```

## Security Features

- JWT-based authentication with HTTP-only cookies
- Role-based access control (RLS) at database level
- Encrypted storage for sensitive settings (Cloudinary credentials)
- Password hashing with bcrypt
- CSRF protection
- Input validation and sanitization

## Database Schema

The system uses the following main tables:

- **users**: User accounts with roles
- **collections**: Content type definitions
- **content**: All content entries
- **media**: Media file metadata
- **settings**: Global configuration

All tables have Row Level Security (RLS) enabled for secure access control.

## Deployment

### Build for Production

```bash
npm run build
npm run start
```

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy

The application will work on Vercel with the Supabase serverless database.

## License

MIT

## Support

For issues, questions, or contributions, please open an issue on GitHub.
