import { NextResponse } from 'next/server';
import { successResponse } from '@/lib/api-response';
import { query } from '@/lib/db';

export async function GET() {
  const status = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: 'unknown',
      server: 'ok'
    },
  };

  try {
    // Simple query to check DB connection
    await query('SELECT 1');
    status.checks.database = 'ok';
  } catch (error) {
    status.status = 'unhealthy';
    status.checks.database = 'failed';
    status.error = error.message;
  }

  const httpStatus = status.status === 'healthy' ? 200 : 503;
  return successResponse(status, status.status === 'healthy' ? null : 'Unhealthy host', httpStatus);
}
