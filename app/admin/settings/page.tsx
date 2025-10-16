'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Settings as SettingsIcon, Cloud, Globe, Palette } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

interface Setting {
  id: string;
  key: string;
  value: Record<string, any>;
  category: string;
  is_encrypted: boolean;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const [cloudinary, setCloudinary] = useState({
    cloud_name: '',
    api_key: '',
    api_secret: ''
  });

  const [site, setSite] = useState({
    title: '',
    logo: '',
    frontend_url: '',
    meta_description: ''
  });

  const [theme, setTheme] = useState({
    mode: 'light',
    primary_color: 'blue'
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.success) {
        setSettings(data.data);

        data.data.forEach((setting: Setting) => {
          if (setting.key === 'cloudinary') {
            setCloudinary(setting.value as any);
          } else if (setting.key === 'site') {
            setSite(setting.value as any);
          } else if (setting.key === 'theme') {
            setTheme(setting.value as any);
          }
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSetting = async (key: string, value: Record<string, any>, category: string, isEncrypted: boolean) => {
    setSaving(true);

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          value,
          category,
          is_encrypted: isEncrypted
        })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'Settings updated successfully'
        });
        fetchSettings();
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to update settings',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update settings',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCloudinarySave = () => {
    saveSetting('cloudinary', cloudinary, 'integration', true);
  };

  const handleSiteSave = () => {
    saveSetting('site', site, 'site', false);
  };

  const handleThemeSave = () => {
    saveSetting('theme', theme, 'theme', false);
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Card>
          <CardContent className="pt-6">
            <p className="text-gray-600">You don't have permission to access settings.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-gray-600">Configure your CMS settings and integrations</p>
      </div>

      <Tabs defaultValue="cloudinary" className="space-y-6">
        <TabsList>
          <TabsTrigger value="cloudinary">
            <Cloud className="mr-2 h-4 w-4" />
            Cloudinary
          </TabsTrigger>
          <TabsTrigger value="site">
            <Globe className="mr-2 h-4 w-4" />
            Site
          </TabsTrigger>
          <TabsTrigger value="theme">
            <Palette className="mr-2 h-4 w-4" />
            Theme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cloudinary">
          <Card>
            <CardHeader>
              <CardTitle>Cloudinary Configuration</CardTitle>
              <CardDescription>
                Configure Cloudinary for media uploads. Get your credentials from the{' '}
                <a
                  href="https://cloudinary.com/console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Cloudinary Dashboard
                </a>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cloud_name">Cloud Name</Label>
                <Input
                  id="cloud_name"
                  value={cloudinary.cloud_name}
                  onChange={(e) => setCloudinary({ ...cloudinary, cloud_name: e.target.value })}
                  placeholder="your-cloud-name"
                />
              </div>
              <div>
                <Label htmlFor="api_key">API Key</Label>
                <Input
                  id="api_key"
                  value={cloudinary.api_key}
                  onChange={(e) => setCloudinary({ ...cloudinary, api_key: e.target.value })}
                  placeholder="123456789012345"
                />
              </div>
              <div>
                <Label htmlFor="api_secret">API Secret</Label>
                <Input
                  id="api_secret"
                  type="password"
                  value={cloudinary.api_secret}
                  onChange={(e) => setCloudinary({ ...cloudinary, api_secret: e.target.value })}
                  placeholder="abcdefghijklmnopqrstuvwxyz"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This value will be encrypted when saved
                </p>
              </div>
              <Button onClick={handleCloudinarySave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Cloudinary Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="site">
          <Card>
            <CardHeader>
              <CardTitle>Site Configuration</CardTitle>
              <CardDescription>
                Configure general site settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Site Title</Label>
                <Input
                  id="title"
                  value={site.title}
                  onChange={(e) => setSite({ ...site, title: e.target.value })}
                  placeholder="My Headless CMS"
                />
              </div>
              <div>
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  value={site.logo}
                  onChange={(e) => setSite({ ...site, logo: e.target.value })}
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div>
                <Label htmlFor="frontend_url">Frontend URL</Label>
                <Input
                  id="frontend_url"
                  value={site.frontend_url}
                  onChange={(e) => setSite({ ...site, frontend_url: e.target.value })}
                  placeholder="https://example.com"
                />
                <p className="text-xs text-gray-500 mt-1">
                  The URL of your frontend application
                </p>
              </div>
              <div>
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea
                  id="meta_description"
                  value={site.meta_description}
                  onChange={(e) => setSite({ ...site, meta_description: e.target.value })}
                  placeholder="A powerful dynamic headless CMS"
                  rows={3}
                />
              </div>
              <Button onClick={handleSiteSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Site Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle>Theme Configuration</CardTitle>
              <CardDescription>
                Customize the appearance of your CMS
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="mode">Theme Mode</Label>
                <select
                  id="mode"
                  value={theme.mode}
                  onChange={(e) => setTheme({ ...theme, mode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div>
                <Label htmlFor="primary_color">Primary Color</Label>
                <select
                  id="primary_color"
                  value={theme.primary_color}
                  onChange={(e) => setTheme({ ...theme, primary_color: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="blue">Blue</option>
                  <option value="green">Green</option>
                  <option value="red">Red</option>
                  <option value="orange">Orange</option>
                  <option value="gray">Gray</option>
                </select>
              </div>
              <Button onClick={handleThemeSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Theme Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>API Information</CardTitle>
          <CardDescription>
            Use these endpoints to access your content from external applications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">Base URL</p>
            <code className="text-sm bg-gray-100 px-3 py-2 rounded block">
              {typeof window !== 'undefined' ? window.location.origin : ''}/api
            </code>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">Example Endpoints</p>
            <div className="space-y-1">
              <code className="text-sm bg-gray-100 px-3 py-2 rounded block">
                GET /api/collections - List all collections
              </code>
              <code className="text-sm bg-gray-100 px-3 py-2 rounded block">
                GET /api/content?collection_id=[ID] - Get content for a collection
              </code>
              <code className="text-sm bg-gray-100 px-3 py-2 rounded block">
                GET /api/media - List all media files
              </code>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
