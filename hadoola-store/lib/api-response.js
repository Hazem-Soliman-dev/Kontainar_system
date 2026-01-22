import { NextResponse } from 'next/server';

/**
 * Create a successful JSON response
 * @param {any} data - Response data
 * @param {string} message - Optional success message
 * @param {number} status - HTTP status code (default 200)
 * @returns {NextResponse}
 */
export function successResponse(data, message = null, status = 200) {
  const responseBody = {
    success: true,
  };
  
  if (message) {
    responseBody.message = message;
  }
  
  if (data !== undefined && data !== null) {
    responseBody.data = data;
  }
  
  return NextResponse.json(responseBody, { status });
}

/**
 * Create an error JSON response
 * @param {string} message - Error message
 * @param {number} status - HTTP status code (default 500)
 * @param {object} errors - Optional validation errors object
 * @returns {NextResponse}
 */
export function errorResponse(message, status = 500, errors = null) {
  const responseBody = {
    success: false,
    message,
  };
  
  if (errors) {
    responseBody.errors = errors;
  }
  
  return NextResponse.json(responseBody, { status });
}

/**
 * Create a paginated response
 * @param {Array} items - Array of items
 * @param {number} page - Current page
 * @param {number} perPage - Items per page
 * @param {number} total - Total number of items
 * @returns {NextResponse}
 */
export function paginatedResponse(items, page, perPage, total) {
  const totalPages = Math.ceil(total / perPage);
  
  return NextResponse.json({
    success: true,
    data: items,
    meta: {
      current_page: page,
      per_page: perPage,
      total: total,
      total_pages: totalPages,
      has_more: page < totalPages,
    },
  });
}

/**
 * Validate required fields in request body
 * @param {object} body - Request body
 * @param {string[]} requiredFields - Array of required field names
 * @returns {{valid: boolean, errors: object|null}}
 */
export function validateRequired(body, requiredFields) {
  const errors = {};
  
  for (const field of requiredFields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      errors[field] = [`The ${field.replace(/_/g, ' ')} field is required.`];
    }
  }
  
  const valid = Object.keys(errors).length === 0;
  return { valid, errors: valid ? null : errors };
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password requirements
 * @param {string} password - Password to validate
 * @param {number} minLength - Minimum length (default 8)
 * @returns {boolean}
 */
export function isValidPassword(password, minLength = 8) {
  return typeof password === 'string' && password.length >= minLength;
}

/**
 * Parse JSON body from request, with error handling
 * @param {Request} request - Next.js request object
 * @returns {Promise<{body: object|null, error: NextResponse|null}>}
 */
export async function parseJsonBody(request) {
  try {
    const body = await request.json();
    return { body, error: null };
  } catch (error) {
    return {
      body: null,
      error: errorResponse('Invalid JSON request body.', 400)
    };
  }
}

/**
 * Get query parameters from request URL
 * @param {Request} request - Next.js request object
 * @returns {URLSearchParams}
 */
export function getQueryParams(request) {
  const url = new URL(request.url);
  return url.searchParams;
}

/**
 * Parse integer query parameter with default
 * @param {URLSearchParams} params - Query parameters
 * @param {string} name - Parameter name
 * @param {number} defaultValue - Default value
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number}
 */
export function getIntParam(params, name, defaultValue, min = 1, max = Infinity) {
  const value = parseInt(params.get(name) || defaultValue, 10);
  if (isNaN(value)) return defaultValue;
  return Math.max(min, Math.min(max, value));
}

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  validateRequired,
  isValidEmail,
  isValidPassword,
  parseJsonBody,
  getQueryParams,
  getIntParam
};
