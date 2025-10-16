# Quick Start Guide

Get your Headless CMS up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Supabase account (database is already configured)
- Cloudinary account (optional, for media uploads)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Environment Setup

Your `.env` file should already contain:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key
```

The database schema has already been created with all necessary tables and security policies.

## Step 3: Create Your First Admin User

### Option A: Using the API (Recommended)

Start the development server:

```bash
npm run dev
```

Then create an admin user via API:

```bash
curl -X POST http://localhost:3000/api/seed-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "ChangeThisPassword123!",
    "name": "Admin User",
    "secret": "cms-seed-2024"
  }'
```

### Option B: Using the Register Endpoint

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "ChangeThisPassword123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

## Step 4: Login to Admin Dashboard

1. Visit: http://localhost:3000/admin/login
2. Login with your credentials:
   - Email: admin@example.com
   - Password: ChangeThisPassword123!

## Step 5: Configure Cloudinary (Optional)

1. Go to **Settings** tab
2. Click on **Cloudinary** tab
3. Enter your credentials:
   - Cloud Name
   - API Key
   - API Secret
4. Click **Save Cloudinary Settings**

Get your credentials from: https://cloudinary.com/console

## Step 6: Create Your First Collection

1. Go to **Collections** tab
2. Click **New Collection**
3. Fill in the details:
   - **Name**: Blog Posts
   - **Slug**: blog-posts (auto-generated)
   - **Description**: Articles and blog posts
4. Click **Add Field** to add fields:

   **Field 1:**
   - Label: Title
   - Name: title
   - Type: Text
   - Required: ✓

   **Field 2:**
   - Label: Content
   - Name: content
   - Type: Textarea
   - Required: ✓

   **Field 3:**
   - Label: Featured Image
   - Name: featured_image
   - Type: Image
   - Required: ✗

   **Field 4:**
   - Label: Published Date
   - Name: published_date
   - Type: Date
   - Required: ✓

5. Click **Create Collection**

## Step 7: Create Your First Content Entry

1. Go to **Content** tab
2. Select your collection: "Blog Posts"
3. Click **New Entry**
4. Fill in the form:
   - Title: My First Blog Post
   - Content: This is my first blog post content...
   - Featured Image: (optional URL)
   - Published Date: Select today's date
5. Set Status to **Published**
6. Click **Create**

## Step 8: Access Your Content via API

Test your API:

```bash
# Get all collections
curl http://localhost:3000/api/collections

# Get content for your collection (replace COLLECTION_ID)
curl http://localhost:3000/api/content?collection_id=COLLECTION_ID&status=published
```

Or visit in your browser:
- http://localhost:3000/api/collections
- http://localhost:3000/api/content?status=published

## Step 9: Create Additional Users (Optional)

1. Go to **Users** tab
2. Click **New User**
3. Fill in the details:
   - Name: Editor User
   - Email: editor@example.com
   - Password: SecurePassword123!
   - Role: Editor
4. Click **Create User**

## Common Tasks

### Upload Media

1. Configure Cloudinary first (Step 5)
2. Go to **Media** tab
3. Click **Upload Media**
4. Select your file
5. Optional: Set folder and tags
6. Click **Upload**

### Change Your Password

1. Go to **Users** tab
2. Find your user
3. Click Edit (pencil icon)
4. Enter new password
5. Click **Update User**

### Update Site Settings

1. Go to **Settings** tab
2. Click on **Site** tab
3. Update:
   - Site Title
   - Logo URL
   - Frontend URL
   - Meta Description
4. Click **Save Site Settings**

## Production Deployment

### Build for Production

```bash
npm run build
npm run start
```

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - JWT_SECRET
   - ENCRYPTION_KEY
4. Deploy!

The application will automatically work with Vercel and Supabase.

## Troubleshooting

### Can't Login

- Make sure you created an admin user (Step 3)
- Check that your email and password are correct
- Clear browser cookies and try again

### Can't Upload Media

- Make sure Cloudinary is configured in Settings
- Check that your Cloudinary credentials are correct
- Verify your Cloudinary account is active

### API Returns Errors

- Make sure you're logged in (for protected endpoints)
- Check that you have the correct role for the operation
- Verify your database connection is working

### Build Fails

- Run `npm install` again
- Delete `.next` folder and rebuild
- Check that all environment variables are set

## Next Steps

- Read the full [README.md](./README.md)
- Check out [API_EXAMPLES.md](./API_EXAMPLES.md) for frontend integration
- Review [FEATURES.md](./FEATURES.md) for complete feature list
- Customize the design and branding
- Create more collections for your use case
- Build your frontend application

## Support

For issues or questions:
- Check the documentation files
- Review the API examples
- Open an issue on GitHub

## Security Notes

⚠️ **Important**: Before going to production:

1. Change all default passwords
2. Update JWT_SECRET and ENCRYPTION_KEY to strong random values
3. Use HTTPS in production
4. Keep your Supabase credentials secure
5. Regularly update dependencies
6. Enable rate limiting if needed
7. Monitor for suspicious activity

## Success!

You now have a fully functional headless CMS! 🎉

Visit your admin dashboard and start creating content.
