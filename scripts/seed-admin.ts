import { createUser } from '../lib/auth';

async function seedAdmin() {
  try {
    console.log('Creating admin user...');

    const admin = await createUser(
      'admin@example.com',
      'admin123',
      'Admin User',
      'admin'
    );

    console.log('Admin user created successfully!');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('\nPlease change this password after first login.');
  } catch (error: any) {
    if (error.message?.includes('duplicate')) {
      console.log('Admin user already exists.');
    } else {
      console.error('Error creating admin user:', error.message);
    }
  }
}

seedAdmin();
