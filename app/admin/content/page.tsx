'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, FileText, Edit, Eye } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface Collection {
  id: string;
  name: string;
  slug: string;
  fields: any[];
}

interface ContentItem {
  id: string;
  collection_id: string;
  data: Record<string, any>;
  status: string;
  created_at: string;
  collections: { name: string; slug: string };
}

export default function ContentPage() {
  const searchParams = useSearchParams();
  const collectionParam = searchParams.get('collection');

  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<string>(collectionParam || '');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [status, setStatus] = useState('draft');
  const { toast } = useToast();
  const { user } = useAuth();

  const canEdit = user?.role === 'admin' || user?.role === 'editor';

  useEffect(() => {
    fetchCollections();
  }, []);

  useEffect(() => {
    if (selectedCollection) {
      fetchContent();
    }
  }, [selectedCollection]);

  const fetchCollections = async () => {
    try {
      const response = await fetch('/api/collections');
      const data = await response.json();
      if (data.success) {
        setCollections(data.data);
        if (!selectedCollection && data.data.length > 0) {
          setSelectedCollection(collectionParam || data.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchContent = async () => {
    try {
      const response = await fetch(`/api/content?collection_id=${selectedCollection}`);
      const data = await response.json();
      if (data.success) {
        setContent(data.data.items);
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const getCurrentCollection = () => {
    return collections.find(c => c.id === selectedCollection);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const collection = getCurrentCollection();
    if (!collection) return;

    const requiredFields = collection.fields.filter(f => f.required);
    const missingFields = requiredFields.filter(f => !formData[f.name]);

    if (missingFields.length > 0) {
      toast({
        title: 'Error',
        description: `Missing required fields: ${missingFields.map(f => f.label).join(', ')}`,
        variant: 'destructive'
      });
      return;
    }

    try {
      const url = editingId ? `/api/content/${editingId}` : '/api/content';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collection_id: selectedCollection,
          data: formData,
          status
        })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: `Content ${editingId ? 'updated' : 'created'} successfully`
        });
        setDialogOpen(false);
        setFormData({});
        setStatus('draft');
        setEditingId(null);
        fetchContent();
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to save content',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save content',
        variant: 'destructive'
      });
    }
  };

  const openEditDialog = (item: ContentItem) => {
    setEditingId(item.id);
    setFormData(item.data);
    setStatus(item.status);
    setDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingId(null);
    setFormData({});
    setStatus('draft');
    setDialogOpen(true);
  };

  const deleteContent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) {
      return;
    }

    try {
      const response = await fetch(`/api/content/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'Content deleted successfully'
        });
        fetchContent();
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to delete content',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete content',
        variant: 'destructive'
      });
    }
  };

  const renderField = (field: any) => {
    const value = formData[field.name] || '';

    switch (field.type) {
      case 'textarea':
        return (
          <Textarea
            value={value}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        );
      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        );
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.checked })}
              className="rounded border-gray-300"
            />
          </div>
        );
      case 'date':
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        );
      case 'image':
        return (
          <div className="space-y-2">
            <Input
              type="url"
              placeholder="Image URL"
              value={value}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              required={field.required}
            />
            {value && (
              <img src={value} alt="Preview" className="w-32 h-32 object-cover rounded" />
            )}
          </div>
        );
      default:
        return (
          <Input
            value={value}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            required={field.required}
          />
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'archived':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const currentCollection = getCurrentCollection();

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content</h1>
          <p className="mt-2 text-gray-600">Manage your content entries</p>
        </div>
        {canEdit && currentCollection && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            New Entry
          </Button>
        )}
      </div>

      <div className="mb-6">
        <Label>Collection</Label>
        <Select value={selectedCollection} onValueChange={setSelectedCollection}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select a collection" />
          </SelectTrigger>
          <SelectContent>
            {collections.map((collection) => (
              <SelectItem key={collection.id} value={collection.id}>
                {collection.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!currentCollection ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No collection selected</h3>
            <p className="text-gray-600 text-center">
              Select a collection to view and manage content
            </p>
          </CardContent>
        </Card>
      ) : content.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No content yet</h3>
            <p className="text-gray-600 text-center mb-4">
              Create your first content entry for {currentCollection.name}
            </p>
            {canEdit && (
              <Button onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Create Entry
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                {currentCollection.fields.slice(0, 3).map((field) => (
                  <TableHead key={field.name}>{field.label}</TableHead>
                ))}
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {content.map((item) => (
                <TableRow key={item.id}>
                  {currentCollection.fields.slice(0, 3).map((field) => (
                    <TableCell key={field.name}>
                      {field.type === 'image' ? (
                        item.data[field.name] ? (
                          <img src={item.data[field.name]} alt="" className="h-10 w-10 object-cover rounded" />
                        ) : '-'
                      ) : field.type === 'boolean' ? (
                        item.data[field.name] ? 'Yes' : 'No'
                      ) : (
                        String(item.data[field.name] || '-').substring(0, 50)
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <Badge className={getStatusColor(item.status)}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(item.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {canEdit && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteContent(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit' : 'Create'} {currentCollection?.name} Entry
            </DialogTitle>
            <DialogDescription>
              Fill in the fields below
            </DialogDescription>
          </DialogHeader>
          {currentCollection && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {currentCollection.fields.map((field) => (
                <div key={field.name}>
                  <Label>
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </Label>
                  {renderField(field)}
                </div>
              ))}
              <div>
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
