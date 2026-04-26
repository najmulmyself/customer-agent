#!/usr/bin/env node

/**
 * Database Seeding Script
 * Seeds the database with test data for development
 */

import pool from './src/config/database';
import logger from './src/config/logger';
import fs from 'fs';
import path from 'path';

const runSeeder = async () => {
  try {
    logger.info('🌱 Starting database seeding...');

    // Read the seed SQL file
    const seedSQL = fs.readFileSync(
      path.join(__dirname, 'seed.sql'),
      'utf-8'
    );

    // Execute the seed SQL
    await pool.query(seedSQL);

    logger.info('✅ Database seeded successfully!');
    logger.info('');
    logger.info('Test Agent Codes:');
    logger.info('  - AGENT001 (Agent One)');
    logger.info('  - AGENT002 (Agent Two)');
    logger.info('  - AGENT003 (Agent Three)');
    logger.info('');
    logger.info('You can now test the application!');
    
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

runSeeder();
