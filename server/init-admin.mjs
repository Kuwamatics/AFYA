#!/usr/bin/env node
import crypto from 'crypto';
import mysql from 'mysql2/promise';

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'afya';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'AFYA.admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me-admin-pass';

async function initializeAdmin() {
  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    });

    console.log('Connected to database');

    // Hash the admin password
    const passwordHash = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest('hex');

    // Check if admin user already exists
    const [existingAdmin] = await connection.execute(
      'SELECT id FROM admin_accounts WHERE username = ?',
      [ADMIN_USERNAME]
    );

    if (existingAdmin.length > 0) {
      console.log('Admin account already exists');
      await connection.end();
      return;
    }

    // Create admin user in users table
    const [userResult] = await connection.execute(
      'INSERT INTO users (openId, name, email, role, loginMethod, createdAt, updatedAt, lastSignedIn) VALUES (?, ?, ?, ?, ?, NOW(), NOW(), NOW())',
      [`admin-${Date.now()}`, ADMIN_USERNAME, `admin@afya.com`, 'admin', 'admin']
    );

    const adminUserId = userResult.insertId;
    console.log(`Created admin user with ID: ${adminUserId}`);

    // Create admin account
    await connection.execute(
      'INSERT INTO admin_accounts (userId, username, passwordHash, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())',
      [adminUserId, ADMIN_USERNAME, passwordHash]
    );

    console.log(`✅ Admin account created successfully!`);
    console.log(`Username: ${ADMIN_USERNAME}`);
    console.log(`Admin login URL: /admin/login`);

    await connection.end();
  } catch (error) {
    console.error('Error initializing admin:', error);
    process.exit(1);
  }
}

initializeAdmin();
