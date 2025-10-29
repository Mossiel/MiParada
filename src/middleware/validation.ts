import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from './errorHandler';

// Validation middleware factory
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Collect all errors
      allowUnknown: false, // Reject unknown properties
      stripUnknown: true // Remove unknown properties
    });

    if (error) {
      const errorMessage = error.details
        .map(detail => detail.message)
        .join(', ');
      
      throw new AppError(`Validation error: ${errorMessage}`, 400);
    }

    // Replace req.body with validated/sanitized value
    req.body = value;
    next();
  };
};

// Validation schemas for User endpoints
export const userSchemas = {
  register: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    name: Joi.string()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 100 characters',
        'any.required': 'Name is required'
      }),
    password: Joi.string()
      .min(6)
      .max(128)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'string.max': 'Password cannot exceed 128 characters',
        'any.required': 'Password is required'
      }),
    role: Joi.string()
      .valid('admin', 'user', 'moderator')
      .optional()
      .default('user')
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  update: Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .optional()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 100 characters'
      }),
    role: Joi.string()
      .valid('admin', 'user', 'moderator')
      .optional(),
    isActive: Joi.boolean().optional()
  }).min(1) // At least one field must be provided
};

// Validation schemas for StopStation endpoints
export const stopStationSchemas = {
  create: Joi.object({
    name: Joi.string()
      .min(2)
      .max(200)
      .required()
      .messages({
        'string.min': 'Station name must be at least 2 characters long',
        'string.max': 'Station name cannot exceed 200 characters',
        'any.required': 'Station name is required'
      }),
    address: Joi.string()
      .min(5)
      .max(500)
      .required()
      .messages({
        'string.min': 'Address must be at least 5 characters long',
        'string.max': 'Address cannot exceed 500 characters',
        'any.required': 'Address is required'
      }),
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .required()
      .messages({
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90',
        'any.required': 'Latitude is required'
      }),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .required()
      .messages({
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180',
        'any.required': 'Longitude is required'
      }),
    description: Joi.string()
      .max(1000)
      .optional()
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      })
  }),

  update: Joi.object({
    name: Joi.string()
      .min(2)
      .max(200)
      .optional()
      .messages({
        'string.min': 'Station name must be at least 2 characters long',
        'string.max': 'Station name cannot exceed 200 characters'
      }),
    address: Joi.string()
      .min(5)
      .max(500)
      .optional()
      .messages({
        'string.min': 'Address must be at least 5 characters long',
        'string.max': 'Address cannot exceed 500 characters'
      }),
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .optional()
      .messages({
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90'
      }),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .optional()
      .messages({
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180'
      }),
    description: Joi.string()
      .max(1000)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    isActive: Joi.boolean().optional()
  }).min(1)
};

// Validation schemas for Syndicate endpoints
export const syndicateSchemas = {
  create: Joi.object({
    name: Joi.string()
      .min(2)
      .max(200)
      .required()
      .messages({
        'string.min': 'Syndicate name must be at least 2 characters long',
        'string.max': 'Syndicate name cannot exceed 200 characters',
        'any.required': 'Syndicate name is required'
      }),
    description: Joi.string()
      .max(1000)
      .optional()
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    contactInfo: Joi.string()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Contact info cannot exceed 500 characters'
      })
  }),

  update: Joi.object({
    name: Joi.string()
      .min(2)
      .max(200)
      .optional()
      .messages({
        'string.min': 'Syndicate name must be at least 2 characters long',
        'string.max': 'Syndicate name cannot exceed 200 characters'
      }),
    description: Joi.string()
      .max(1000)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    contactInfo: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Contact info cannot exceed 500 characters'
      }),
    isActive: Joi.boolean().optional()
  }).min(1)
};

// Validation schemas for Time endpoints
export const timeSchemas = {
  create: Joi.object({
    stopStationId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({
        'string.pattern.base': 'Stop station ID must be a valid MongoDB ObjectId',
        'any.required': 'Stop station ID is required'
      }),
    syndicateId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({
        'string.pattern.base': 'Syndicate ID must be a valid MongoDB ObjectId',
        'any.required': 'Syndicate ID is required'
      }),
    transportType: Joi.number()
      .valid(0, 1) // TransportType.Public = 0, TransportType.Private = 1
      .optional()
      .default(0)
      .messages({
        'any.only': 'Transport type must be 0 (Public) or 1 (Private)'
      }),
    departureTime: Joi.string()
      .pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .required()
      .messages({
        'string.pattern.base': 'Departure time must be in HH:mm format',
        'any.required': 'Departure time is required'
      }),
    arrivalTime: Joi.string()
      .pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .optional()
      .messages({
        'string.pattern.base': 'Arrival time must be in HH:mm format'
      }),
    dayOfWeek: Joi.array()
      .items(Joi.string().valid(
        'monday', 'tuesday', 'wednesday', 'thursday', 
        'friday', 'saturday', 'sunday'
      ))
      .min(1)
      .required()
      .messages({
        'array.min': 'At least one day of the week is required',
        'any.required': 'Days of the week are required'
      }),
    route: Joi.string()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Route cannot exceed 500 characters'
      }),
    price: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Price cannot be negative'
      })
  }),

  update: Joi.object({
    stopStationId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .optional()
      .messages({
        'string.pattern.base': 'Stop station ID must be a valid MongoDB ObjectId'
      }),
    syndicateId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .optional()
      .messages({
        'string.pattern.base': 'Syndicate ID must be a valid MongoDB ObjectId'
      }),
    transportType: Joi.number()
      .valid(0, 1)
      .optional()
      .messages({
        'any.only': 'Transport type must be 0 (Public) or 1 (Private)'
      }),
    departureTime: Joi.string()
      .pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .optional()
      .messages({
        'string.pattern.base': 'Departure time must be in HH:mm format'
      }),
    arrivalTime: Joi.string()
      .pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .optional()
      .messages({
        'string.pattern.base': 'Arrival time must be in HH:mm format'
      }),
    dayOfWeek: Joi.array()
      .items(Joi.string().valid(
        'monday', 'tuesday', 'wednesday', 'thursday', 
        'friday', 'saturday', 'sunday'
      ))
      .min(1)
      .optional()
      .messages({
        'array.min': 'At least one day of the week is required'
      }),
    route: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Route cannot exceed 500 characters'
      }),
    price: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Price cannot be negative'
      }),
    isActive: Joi.boolean().optional()
  }).min(1)
};