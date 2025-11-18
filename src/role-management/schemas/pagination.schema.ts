import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

/**
 * Creates a generic paginated response schema
 * @param itemSchemaRef - Reference to the item schema (e.g., '#/components/schemas/PageResponseDto')
 * @param description - Description for the response
 * @param example - Example data for the items array
 */
export function createPaginatedResponseSchema(
  itemSchemaRef: string,
  description: string,
  example?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  },
): SchemaObject {
  return {
    type: 'object',
    description,
    properties: {
      data: {
        type: 'array',
        items: { $ref: itemSchemaRef },
        description: 'Array of items for the current page',
      },
      total: {
        type: 'number',
        description: 'Total number of items',
        example: example?.total || 25,
      },
      page: {
        type: 'number',
        description: 'Current page number',
        example: example?.page || 1,
      },
      limit: {
        type: 'number',
        description: 'Number of items per page',
        example: example?.limit || 10,
      },
      totalPages: {
        type: 'number',
        description: 'Total number of pages',
        example: example?.totalPages || 3,
      },
      hasNext: {
        type: 'boolean',
        description: 'Whether there is a next page',
        example: example?.hasNext !== undefined ? example.hasNext : true,
      },
      hasPrev: {
        type: 'boolean',
        description: 'Whether there is a previous page',
        example: example?.hasPrev !== undefined ? example.hasPrev : false,
      },
    },
    required: [
      'data',
      'total',
      'page',
      'limit',
      'totalPages',
      'hasNext',
      'hasPrev',
    ],
  };
}

/**
 * Creates pagination query parameter decorators
 */
export const PAGINATION_QUERY_PARAMS = [
  {
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (starts from 1)',
    example: 1,
  },
  {
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (1-100)',
    example: 10,
  },
  {
    name: 'sortBy',
    required: false,
    type: String,
    description: 'Field to sort by',
    example: 'createdAt',
  },
  {
    name: 'sortOrder',
    required: false,
    enum: ['asc', 'desc'],
    description: 'Sort order',
    example: 'desc',
  },
];

/**
 * Decorator that applies all pagination query parameters
 */
export function ApiPaginationQuery() {
  return applyDecorators(
    ApiQuery(PAGINATION_QUERY_PARAMS[0]),
    ApiQuery(PAGINATION_QUERY_PARAMS[1]),
    ApiQuery(PAGINATION_QUERY_PARAMS[2]),
    ApiQuery(PAGINATION_QUERY_PARAMS[3]),
  );
}
