import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Database, Zap, Lock, Cloud } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-blue-100 rounded-full">
              <Database className="h-12 w-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Headless CMS
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            A powerful, dynamic content management system built with Next.js and Supabase.
            Create collections, manage content, and serve data via REST APIs.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" asChild>
              <Link href="/admin">
                Go to Admin Dashboard
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                View Documentation
              </a>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <Database className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Dynamic Collections
            </h3>
            <p className="text-gray-600 text-sm">
              Create custom content types with flexible field definitions
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <Zap className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              REST APIs
            </h3>
            <p className="text-gray-600 text-sm">
              Automatically generated endpoints for all your content
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <Lock className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Role-Based Access
            </h3>
            <p className="text-gray-600 text-sm">
              Secure authentication with admin, editor, and viewer roles
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <Cloud className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Media Management
            </h3>
            <p className="text-gray-600 text-sm">
              Integrated Cloudinary support for image and video uploads
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Getting Started</h2>
          <ol className="space-y-4 text-gray-700">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                1
              </span>
              <div>
                <strong>Create an admin user:</strong> Use the register endpoint or run the seed script to create your first admin account
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                2
              </span>
              <div>
                <strong>Configure Cloudinary:</strong> Add your Cloudinary credentials in the Settings dashboard
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                3
              </span>
              <div>
                <strong>Create collections:</strong> Define your content structure with custom fields
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                4
              </span>
              <div>
                <strong>Add content:</strong> Start creating and managing your content entries
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                5
              </span>
              <div>
                <strong>Connect your frontend:</strong> Use the REST APIs to fetch content in any application
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
