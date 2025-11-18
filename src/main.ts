import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import compression from 'compression';
import { SwaggerTheme, SwaggerThemeNameEnum } from 'swagger-themes';
import { ValidationPipe } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Set up Socket.IO adapter
  app.useWebSocketAdapter(new IoAdapter(app));

  // ✅ Security middlewares
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  app.use(helmet());
  app.use(compression());

  // ✅ Enable CORS
  app.enableCors({
    origin: '*',
    credentials: true,
  });

  // ✅ Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Exchange Admin API')
    .setDescription('Exchange Admin API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    // .addServer('/health', 'Health Check Endpoint')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Add endpoint counts to tag descriptions
  const tagEndpointCounts = {
    'App': 1,
    'Auth': 5,
    'Google Auth': 3,
    'Trading Pairs': 11,
    'Financial Analytics - Wallet & Balance': 5,
    'Financial Analytics - Transactions': 4,
    'Financial Analytics - User Activity': 4,
    'Financial Analytics - Order Management': 3,
    'Financial Analytics - Revenue': 2,
    'Role Management - Pages': 11,
    'Role Management - Permissions': 10,
    'Role Management - Roles': 12,
    'User Management': 14,
    'Webhooks': 1, // Added Webhooks tag
    'Health': 2
  };

  // Update tag descriptions with endpoint counts
  if (document.tags) {
    document.tags = document.tags.map(tag => {
      const count = tagEndpointCounts[tag.name] || 0;
      return {
        ...tag,
        description: tag.description ? `${tag.description} (${count} endpoints)` : `(${count} endpoints)`
      };
    });
  }

  const theme = new SwaggerTheme();
  let themeCss = theme.getBuffer(SwaggerThemeNameEnum.GRUVBOX);
  //themeCss += '\n.swagger-ui section.models { visibility: hidden;}';
  //  themeCss += '\n.swagger-ui .topbar { background-color:rgba(40, 51, 78,1); position: fixed;top: 0; width: 100%;}';
  themeCss += `\n.topbar-wrapper img {content:url(\'https://demo.RKD.com/static/media/RKDlogo.png\'); width:200px; height:auto;}`;
  themeCss += `.swagger-ui { .scheme-container { 
              padding:15px 0;
            } 
            .info {    margin: 10px 0 0;}
            .title {
              font-size:20px !important;
            }
            
          }`;

  const options = {
    explorer: false,
    customCss: themeCss,
    customSiteTitle: 'RKD Exchange Admin API',
    persistAuthorization: true, //// this helps to retain the token even after refreshing the (swagger UI web page)
    uiConfig: {
      defaultModelsExpandDepth: -1,
    },
    swaggerOptions: {
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      filter: true,
      displayRequestDuration: true,
    },
  };

  // Count endpoints by tag
  const summary = {};
  document.paths && Object.values(document.paths).forEach((methods: any) => {
    Object.values(methods).forEach((op: any) => {
      const tags = op.tags || ['Uncategorized'];
      tags.forEach(tag => {
        summary[tag] = (summary[tag] || 0) + 1;
      });
    });
  });

  SwaggerModule.setup('docs', app, document, {
    ...options,
  });

  // SwaggerModule.setup('docs', app, document, { customCss });

  const PORT = process.env.PORT || 8000;
  await app.listen(PORT);
  console.log(`🚀 API running at ${process.env.BACKEND_URL}`);
  console.log(`📘 API Docs at ${process.env.BACKEND_URL}/docs`);
  console.log(`🚀 GraphQL Docs at ${process.env.BACKEND_URL}/graphql`);
  
  // Add GraphQL endpoint information
  const graphqlEndpoint = '/graphql';
  console.log(`GraphQL Playground available at https://studio.apollographql.com/sandbox/explorer?endpoint=${process.env.BACKEND_URL}${graphqlEndpoint}`);
  //console.log(`❤️  Health Check at ${process.env.BACKEND_URL}/health`);
}
bootstrap();