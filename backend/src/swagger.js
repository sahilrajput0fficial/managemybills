import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ManageMyBills',
      version: '1.0.0',
    },
    servers: [
      {
        url: 'http://localhost:3000',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'access_token',
        },
        companyId: {
          type: 'apiKey',
          in: 'header',
          name: 'x-company-id',
        },
      },
    },
  },
  apis: [
    path.join(__dirname, 'app.js'),
    path.join(__dirname, 'routes/**/*.js'),
    path.join(__dirname, 'features/**/*.js'),
  ],
};

const specs = swaggerJsdoc(options);



export default specs;