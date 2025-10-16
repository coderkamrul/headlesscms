# API Integration Examples

This document provides practical examples of how to integrate the Headless CMS APIs into your frontend applications.

## Base Configuration

```javascript
const API_BASE_URL = 'http://localhost:3000/api';

// For production
// const API_BASE_URL = 'https://your-domain.com/api';
```

## Authentication

### Login

```javascript
async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Important for cookies
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (data.success) {
    console.log('Logged in as:', data.data.user);
    return data.data.user;
  } else {
    throw new Error(data.error);
  }
}

// Usage
try {
  const user = await login('admin@example.com', 'password123');
  console.log('User:', user);
} catch (error) {
  console.error('Login failed:', error.message);
}
```

### Check Session

```javascript
async function getSession() {
  const response = await fetch(`${API_BASE_URL}/auth/session`, {
    credentials: 'include'
  });

  const data = await response.json();

  if (data.success) {
    return data.data.user;
  }
  return null;
}

// Usage
const currentUser = await getSession();
if (currentUser) {
  console.log('Logged in as:', currentUser.name);
} else {
  console.log('Not logged in');
}
```

### Logout

```javascript
async function logout() {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
}
```

## Collections

### Get All Collections

```javascript
async function getCollections() {
  const response = await fetch(`${API_BASE_URL}/collections`, {
    credentials: 'include'
  });

  const data = await response.json();
  return data.data;
}

// Usage
const collections = await getCollections();
collections.forEach(collection => {
  console.log(`Collection: ${collection.name} (${collection.slug})`);
  console.log(`Fields:`, collection.fields);
});
```

### Create a Collection (Admin Only)

```javascript
async function createCollection(collectionData) {
  const response = await fetch(`${API_BASE_URL}/collections`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(collectionData)
  });

  const data = await response.json();
  return data;
}

// Usage - Create a blog posts collection
const blogCollection = await createCollection({
  name: 'Blog Posts',
  slug: 'blog-posts',
  description: 'Blog articles and posts',
  icon: 'file-text',
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true
    },
    {
      name: 'content',
      label: 'Content',
      type: 'richtext',
      required: true
    },
    {
      name: 'featured_image',
      label: 'Featured Image',
      type: 'image',
      required: false
    },
    {
      name: 'published_date',
      label: 'Published Date',
      type: 'date',
      required: true
    }
  ]
});
```

## Content

### Get Content for a Collection

```javascript
async function getContent(collectionId, options = {}) {
  const params = new URLSearchParams({
    collection_id: collectionId,
    ...options
  });

  const response = await fetch(`${API_BASE_URL}/content?${params}`, {
    credentials: 'include'
  });

  const data = await response.json();
  return data.data;
}

// Usage - Get published blog posts
const blogPosts = await getContent('collection-id-here', {
  status: 'published',
  page: 1,
  limit: 10
});

console.log('Total posts:', blogPosts.total);
console.log('Posts:', blogPosts.items);
```

### Create Content Entry

```javascript
async function createContent(collectionId, contentData, status = 'draft') {
  const response = await fetch(`${API_BASE_URL}/content`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      collection_id: collectionId,
      data: contentData,
      status
    })
  });

  const data = await response.json();
  return data;
}

// Usage - Create a blog post
const newPost = await createContent('collection-id-here', {
  title: 'My First Blog Post',
  content: 'This is the content of my blog post...',
  featured_image: 'https://example.com/image.jpg',
  published_date: '2024-01-15'
}, 'published');
```

### Update Content Entry

```javascript
async function updateContent(contentId, contentData, status) {
  const response = await fetch(`${API_BASE_URL}/content/${contentId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      data: contentData,
      status
    })
  });

  const data = await response.json();
  return data;
}

// Usage
await updateContent('content-id-here', {
  title: 'Updated Title',
  content: 'Updated content...'
}, 'published');
```

### Delete Content Entry

```javascript
async function deleteContent(contentId) {
  const response = await fetch(`${API_BASE_URL}/content/${contentId}`, {
    method: 'DELETE',
    credentials: 'include'
  });

  const data = await response.json();
  return data;
}
```

## Media

### Get Media Files

```javascript
async function getMedia(options = {}) {
  const params = new URLSearchParams(options);

  const response = await fetch(`${API_BASE_URL}/media?${params}`, {
    credentials: 'include'
  });

  const data = await response.json();
  return data.data;
}

// Usage - Get all images
const images = await getMedia({
  resource_type: 'image',
  page: 1,
  limit: 20
});

console.log('Total images:', images.total);
images.items.forEach(img => {
  console.log(`Image: ${img.secure_url}`);
});
```

### Upload Media

```javascript
async function uploadMedia(file, folder = 'cms', tags = []) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  if (tags.length > 0) {
    formData.append('tags', tags.join(','));
  }

  const response = await fetch(`${API_BASE_URL}/media`, {
    method: 'POST',
    credentials: 'include',
    body: formData
  });

  const data = await response.json();
  return data;
}

// Usage with file input
const fileInput = document.querySelector('input[type="file"]');
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const result = await uploadMedia(file, 'blog-images', ['featured', 'blog']);
    console.log('Uploaded:', result.data.secure_url);
  }
});
```

## Complete Example: Building a Blog Frontend

```javascript
// blog.js - Complete example

class BlogCMS {
  constructor(apiUrl) {
    this.apiUrl = apiUrl;
  }

  async login(email, password) {
    const response = await fetch(`${this.apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    return await response.json();
  }

  async getBlogPosts(page = 1, limit = 10) {
    // First, get the blog collection
    const collections = await this.getCollections();
    const blogCollection = collections.find(c => c.slug === 'blog-posts');

    if (!blogCollection) {
      throw new Error('Blog collection not found');
    }

    // Then get the posts
    const params = new URLSearchParams({
      collection_id: blogCollection.id,
      status: 'published',
      page: page.toString(),
      limit: limit.toString()
    });

    const response = await fetch(`${this.apiUrl}/content?${params}`, {
      credentials: 'include'
    });

    const data = await response.json();
    return data.data;
  }

  async getCollections() {
    const response = await fetch(`${this.apiUrl}/collections`, {
      credentials: 'include'
    });
    const data = await response.json();
    return data.data;
  }

  async getSinglePost(postId) {
    const response = await fetch(`${this.apiUrl}/content/${postId}`, {
      credentials: 'include'
    });
    const data = await response.json();
    return data.data;
  }
}

// Usage
const cms = new BlogCMS('http://localhost:3000/api');

// Get all blog posts
async function displayBlogPosts() {
  const posts = await cms.getBlogPosts(1, 10);

  posts.items.forEach(post => {
    console.log(`
      Title: ${post.data.title}
      Date: ${post.data.published_date}
      Image: ${post.data.featured_image}
      Content: ${post.data.content.substring(0, 100)}...
    `);
  });
}

displayBlogPosts();
```

## React Example

```jsx
import { useState, useEffect } from 'react';

function BlogPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const response = await fetch('http://localhost:3000/api/content?status=published');
        const data = await response.json();

        if (data.success) {
          setPosts(data.data.items);
        }
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="blog-posts">
      {posts.map((post) => (
        <article key={post.id} className="post">
          <h2>{post.data.title}</h2>
          {post.data.featured_image && (
            <img src={post.data.featured_image} alt={post.data.title} />
          )}
          <div dangerouslySetInnerHTML={{ __html: post.data.content }} />
          <time>{new Date(post.published_at).toLocaleDateString()}</time>
        </article>
      ))}
    </div>
  );
}

export default BlogPosts;
```

## Vue.js Example

```vue
<template>
  <div class="blog-posts">
    <div v-if="loading">Loading...</div>
    <article v-else v-for="post in posts" :key="post.id" class="post">
      <h2>{{ post.data.title }}</h2>
      <img v-if="post.data.featured_image" :src="post.data.featured_image" :alt="post.data.title" />
      <div v-html="post.data.content"></div>
      <time>{{ formatDate(post.published_at) }}</time>
    </article>
  </div>
</template>

<script>
export default {
  data() {
    return {
      posts: [],
      loading: true
    };
  },
  async mounted() {
    try {
      const response = await fetch('http://localhost:3000/api/content?status=published');
      const data = await response.json();

      if (data.success) {
        this.posts = data.data.items;
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      this.loading = false;
    }
  },
  methods: {
    formatDate(date) {
      return new Date(date).toLocaleDateString();
    }
  }
};
</script>
```

## Error Handling

All API responses follow this format:

```javascript
// Success response
{
  "success": true,
  "message": "Request completed successfully",
  "data": { ... }
}

// Error response
{
  "success": false,
  "message": "Request failed",
  "error": "Specific error message"
}
```

Always check the `success` field before processing data:

```javascript
const response = await fetch(url);
const data = await response.json();

if (data.success) {
  // Handle success
  console.log(data.data);
} else {
  // Handle error
  console.error(data.error);
}
```

## Pagination

Content and media endpoints support pagination:

```javascript
// Get page 2 with 20 items per page
const response = await fetch(
  `${API_BASE_URL}/content?collection_id=xxx&page=2&limit=20`
);

const data = await response.json();
console.log('Total items:', data.data.total);
console.log('Current page:', data.data.page);
console.log('Total pages:', data.data.totalPages);
console.log('Items:', data.data.items);
```

## Best Practices

1. **Always use credentials: 'include'** for authenticated requests
2. **Check the success field** in responses before processing
3. **Handle errors gracefully** with try-catch blocks
4. **Use environment variables** for the API base URL
5. **Implement loading states** in your UI
6. **Cache responses** when appropriate
7. **Use pagination** for large datasets
8. **Validate user input** before sending to API
9. **Display user-friendly error messages**
10. **Keep sensitive operations server-side only**
