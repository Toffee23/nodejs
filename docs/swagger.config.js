// swagger.config.js
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GemFinds API Endpoints Documentation',
      version: '1.0.0',
      description: 'Comprehensive documentation for GemFinds API endpoints, including authentication, business management, reviews, posts, images, notifications, and search functionalities.',
    },
    servers: [
      { url: "http://localhost:8000" },
      { url: "https://gemfindsapi.pxxl.click" },
      { url: "https://findsta.onrender.com" }
    ],
    // tags: [  // ADD THIS BLOCK
    //   { name: 'Auth', description: 'Authentication & user management endpoints' },
    //   { name: 'Default', description: 'Test and utility endpoints' },
    //   { name: 'Business', description: 'Business profiles and management' },
    //   { name: 'Reviews', description: 'Reviews, comments and ratings' },
    //   { name: 'Messages', description: 'Real-time chat and messaging' },
    //   { name: 'Posts', description: 'Social posts and feed' },
    //   { name: 'Notifications', description: 'Push and in-app notifications' },
    //   { name: 'Search', description: 'Search and discovery' },
    // ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      responses: {
        BadRequest: {
          description: 'Invalid input',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        Unauthorized: {
          description: 'Missing or invalid token',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        ServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      },
      schemas: {
        // === ALL YOUR ORIGINAL SCHEMAS ===
        UserSignup: {
          type: 'object',
          required: ['email', 'password', 'fullname', 'username', 'phoneNumber'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
            password: { type: 'string', minLength: 8, example: 'password123' },
            fullname: { type: 'string', example: 'Mark Zuckerberg' },
            username: { type: 'string', example: 'markzuck' },
            phoneNumber: { type: 'string', example: '09133333333' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
            password: { type: 'string', example: 'password123' },
          },
        },
        VerifyEmailRequest: {
          type: 'object',
          required: ['email', 'code'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
            code: { type: 'string', pattern: '^[0-9]{6}$', example: '123456' },
          },
        },
        ForgotPasswordRequest: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
          },
        },
        VerifyForgotPasswordRequest: {
          type: 'object',
          required: ['email', 'code'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
            code: { type: 'string', pattern: '^[0-9]{6}$', example: '123456' },
          },
        },
        ResetPasswordRequest: {
          type: 'object',
          required: ['email', 'code', 'newPassword'],
          properties: {
            email: { type: 'string', format: 'email', example: 'markzuck@gmail.com' },
            code: { type: 'string', pattern: '^[0-9]{6}$', example: '123456' },
            newPassword: { type: 'string', minLength: 8, example: 'newpassword123' },
          },
        },
        UpdatePasswordRequest: {
          type: 'object',
          required: ['oldPassword', 'newPassword'],
          properties: {
            oldPassword: { type: 'string', example: 'password123' },
            newPassword: { type: 'string', minLength: 8, example: 'newpassword123' },
          },
        },
        BusinessUpdateRequest: {
          type: 'object',
          properties: {
            businessName: { type: 'string', example: 'Lovers Plaza Hotel' },
            address: { type: 'string', example: 'No 55 Ikoyi Street Off, Lagos' },
            description: { type: 'string', example: 'Home away from home' },
            openHours: { type: 'string', example: '8:00am - 12:00pm' },
            profilePicture: { type: 'string', example: 'https://example.com/profile.jpg' },
          },
        },
        PostCreateRequest: {
          type: 'object',
          required: ['content'],
          properties: {
            content: { type: 'string', example: 'New post content' },
            images: { type: 'array', items: { type: 'string' }, example: ['https://example.com/image1.jpg'] },
          },
        },
        ReviewCreateRequest: {
          type: 'object',
          required: ['businessId', 'rating', 'comment'],
          properties: {
            businessId: { type: 'string', example: '68cbdec46e90e4ff6b76f60d' },
            rating: { type: 'number', example: 4.5 },
            comment: { type: 'string', example: 'Great service!' },
          },
        },
        UploadImageRequest: {
          type: 'object',
          required: ['image'],
          properties: {
            image: { type: 'string', format: 'binary', description: 'The image file to upload' },
          },
        },
        AnalyticsResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            views: { type: 'number', example: 10000 },
            visitors: { type: 'number', example: 5000 },
            followers: { type: 'number', example: 7000 },
            likes: { type: 'number', example: 2000 },
            reviewsCount: { type: 'number', example: 322 },
            rating: { type: 'number', example: 4.5 },
            graphData: { type: 'array', items: { type: 'object' }, example: [{ date: '2024-01-01', value: 100 }] },
          },
        },
        CategoriesResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            categories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  category: { type: 'string', example: 'Nightlife & Hotspots' },
                  tags: { type: 'string', example: 'Lounge, Club, Bar, Franchise consulting, DJ Nights' }
                }
              },
              example: [
                { category: 'Nightlife & Hotspots', tags: 'Lounge, Club, Bar, Franchise consulting, DJ Nights' },
                { category: 'Food & Dining', tags: 'Restaurant, Quick Bites, Fine Dining, Local Dishes' }
              ]
            },
          },
        },
        PersonalTagsResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            tags: { type: 'array', items: { type: 'string' }, example: ['Trending Food Spots', 'Drinks & Nightlife'] },
          },
        },
        SetAccountTypeRequest: {
          type: 'object',
          required: ['id', 'accountType'],
          properties: {
            id: { type: 'string', example: '68d949c837dd1eed2d12fdcd' },
            accountType: { type: 'string', example: 'Business' },
          },
        },
        AddBusinessRequest: {
          type: 'object',
          required: ['businessName', 'location', 'description', 'categories', 'tags'],
          properties: {
            businessName: { type: 'string', description: 'The name of the business', example: 'Rits Grills' },
            location: { type: 'string', description: 'The location of the business', example: 'A fast food joint with decent and delicious meals.' },
            description: { type: 'string', description: 'A brief description of the business', example: 'Great food & ambiance' },
            category: { type: 'string', example: 'Food & Dining' },
            tags: { type: 'string', description: 'Comma-separated list or array of tags', example: ["Breakfast & Brunch", "Quick Bites & Snacks"]},
            businessProfilePicture: { type: 'string', description: 'URL of the pre-uploaded business profile picture', example: '' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Success' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '68cbdec46e90e4ff6b76f60d' },
                email: { type: 'string', example: 'markzuck@gmail.com' },
                fullname: {type: 'string', example: 'Mark Zuckerberg' },
                username: { type: 'string', example: 'markzuck' },
                phoneNumber: { type: 'string', example: '09147697253' },
                accountType: { type: 'string', example: 'Business' },
                categories: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      category: { type: 'string', example: 'food & Dining' },
                      tags: { type: 'array', items: { type: 'string' }, example: ['Local Dishes', 'Restaurant', 'Buffet', 'Bukka', 'Quick Bites'] },
                    },
                  },
                },
                isEmailVerified: { type: 'boolean', example: true },
                isActive: { type: 'boolean', example: true },
                lastLoginAt: { type: 'string', format: 'date-time' },
                profileCompleteness: { type: 'number', example: 100 },
                address: { type: 'string', example: '50 Siaka Stevens Street, Freetown, Sierra Leone' },
                description: { type: 'string', example: 'We now offer premium champagne and unique cocktails' },
                rating: { type: 'number', example: 4.5 },
                reviewsCount: { type: 'number', example: 322 },
                openHours: { type: 'string', example: '' },
                profilePicture: { type: 'string', example: 'https://example.com/profile.jpg' },
                followers: { type: 'number', example: 7000 },
                likes: { type: 'number', example: 2000 },
              },
            },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          },
        },
        BusinessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Success' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '68cbdec46e90e4ff6b76f60d' },
                businessName: { type: 'string', example: 'Grand Hotel' },
                description: { type: 'string', example: 'A luxurious hotel experience' },
                location: { type: 'string', example: 'Lagos, Nigeria' },
                accountType: { type: 'string', example: 'Business' },
                category: { type: 'string', example: 'Hotels & Stays' },
                tags: { type: 'array', items: { type: 'string' }, example: ['Hotel', 'Luxury Stay'] },
                profilePicture: { type: 'boolean', example: true },
                isActive: { type: 'boolean', example: true },
                lastLoginAt: { type: 'string', format: 'date-time' },
                profileCompleteness: { type: 'number', example: 100 },
                rating: { type: 'number', example: 4.5 },
                reviewsCount: { type: 'number', example: 322 },
                openHours: { type: 'string', example: '' },
                profilePicture: { type: 'string', example: 'https://example.com/profile.jpg' },
                followers: { type: 'number', example: 7000 },
                likes: { type: 'number', example: 2000 },
              },
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Succesful' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Invalid credentials' },
          },
        },

        // === NEW GENERAL REVIEW SCHEMAS (MERGED INTO SINGLE `schemas`) ===
        CreateReviewRequest: {
          type: 'object',
          properties: {
            rating: { type: 'integer', minimum: 1, maximum: 5 },
            text: { type: 'string', minLength: 1 },
            image: { type: 'string', format: 'binary' }
          },
          required: ['rating', 'text']
        },

        EditReviewRequest: {
          type: 'object',
          properties: {
            rating: { type: 'integer', minimum: 1, maximum: 5 },
            text: { type: 'string', minLength: 1 }
          }
        },

        GeneralReviewResponse: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            userId: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                username: { type: 'string' },
                profilePic: { type: 'string', format: 'uri' }
              }
            },
            rating: { type: 'integer' },
            text: { type: 'string' },
            imageUrl: { type: 'string', format: 'uri', nullable: true },
            likes: { type: 'array', items: { type: 'string' } },
            comments: { type: 'array', items: { $ref: '#/components/schemas/CommentResponse' } },
            shareCount: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            timeframe: { type: 'string' },
            shareLinks: {
              type: 'object',
              properties: {
                twitter: { type: 'string', format: 'uri' },
                whatsapp: { type: 'string', format: 'uri' },
                facebook: { type: 'string', format: 'uri' }
              }
            }
          }
        },

        CommentResponse: {
          type: 'object',
          properties: {
            userId: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                username: { type: 'string' },
                profilePic: { type: 'string', format: 'uri' }
              }
            },
            text: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            timeframe: { type: 'string' }
          }
        },
        SendMessageRequest: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            receiverId: {
              type: 'string',
              description: 'ID of the user receiving the message',
              example: '64a1b2c3d4e5f6789012345'
            },
            text: {
              type: 'string',
              description: 'Text content (required only for type=text)',
              example: 'Hey! How are you?',
              nullable: true
            },
            // type: {
            //   type: 'string',
            //   enum: ['text', 'image', 'file'],
            //   default: 'text',
            //   description: 'Type of the message'
            // },
            image: {
              type: 'string',
              nullable: true,
              description: 'URL of the uploaded image (when type=image)',
              example: ""
            },
            // fileUrl: {
            //   type: 'string',
            //   nullable: true,
            //   description: 'URL of the uploaded file (when type=file)'
            // },
            // fileName: {
            //   type: 'string',
            //   nullable: true,
            //   description: 'Original name of the file'
            // },
            // fileSize: {
            //   type: 'integer',
            //   nullable: true,
            //   description: 'Size of the file in bytes'
            // },
            // fileType: {
            //   type: 'string',
            //   nullable: true,
            //   description: 'MIME type of the file (e.g., application/pdf)'
            // }
          }
        },

        MessageResponse: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '64f8a1b2c3d4e5f678901234'
            },
            from: {
              type: 'string',
              description: 'Sender user ID',
              example: '64a1b2c3d4e5f6789012345'
            },
            to: {
              type: 'string',
              description: 'Recipient user ID',
              example: '64b2c3d4e5f6789012346'
            },
            content: {
              type: 'string',
              nullable: true,
              example: 'Hello there!'
            },
            type: {
              type: 'string',
              enum: ['text', 'image', 'file'],
              default: 'text'
            },
            imageUrl: { type: 'string', nullable: true },
            fileUrl: { type: 'string', nullable: true },
            fileName: { type: 'string', nullable: true },
            fileSize: { type: 'integer', nullable: true },
            fileType: { type: 'string', nullable: true },
            isRead: {
              type: 'boolean',
              default: false
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2025-11-20T10:30:45.123Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2025-11-20T10:30:45.123Z'
            }
          }
        }
      }
    }
  },
  // apis: [path.join(__dirname, '../routes/*.js')],
  apis: [path.join(__dirname, '../routes/*.js')],
};

let swaggerSpec;
try {
  swaggerSpec = swaggerJsdoc(swaggerOptions);
  // console.log('✅ Swagger spec generated successfully');
} catch (err) {
  console.error('❌ Swagger spec generation error:', err.message);
  // Return a minimal spec on error
  swaggerSpec = {
    openapi: '3.0.0',
    info: {
      title: 'GemFinds API',
      version: '1.0.0'
    },
    paths: {}
  };
}

module.exports = swaggerSpec;