// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as compression from 'compression';
import * as session from 'express-session';
import { RateLimiterMiddleware } from './common/middleware/rate-limiter.middleware';
import { IoAdapter } from '@nestjs/platform-socket.io';

// Adapter personnalisé pour Socket.io
class CustomIoAdapter extends IoAdapter {
  constructor(private app: any) {
    super(app);
  }
  
  createIOServer(port: number, options?: any): any {
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      allowEIO3: true,
      path: '/socket.io',
      connectTimeout: 45000,
      pingTimeout: 30000,
      pingInterval: 25000,
      upgradeTimeout: 10000,
      maxHttpBufferSize: 1e8,  // 100 MB
      serveClient: false,
    });
    
    // Log when server is ready
    server.on('connection', (socket) => {
      console.log(`Socket connected: ${socket.id}`);
      
      socket.on('disconnect', (reason) => {
        console.log(`Socket disconnected: ${socket.id}, reason: ${reason}`);
      });
    });
    
    return server;
  }
}

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  
  // Utiliser l'adaptateur WebSocket personnalisé
  app.useWebSocketAdapter(new CustomIoAdapter(app));
  
  // Global prefix for all routes
  app.setGlobalPrefix('api/v1');
  
  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  
  // Security middleware (avec configuration adaptée pour NextJS)
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production',
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
  }));
  
  // Session middleware pour CSRF - COMMENTÉ pour le développement
  /*
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'fallback-session-secret-for-dev-only',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 24 heures
      },
    }),
  );
  */
  
  // Compression
  app.use(compression());
  
  // Dans NestJS, on doit créer des routes via le contrôleur ou utiliser l'objet HTTP natif
  const httpServer = app.getHttpAdapter().getInstance();
  httpServer.get('/api/v1/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });
  
  // CORS configuration
  const frontendUrls = process.env.FRONTEND_URL 
    ? process.env.FRONTEND_URL.split(',') 
    : ['http://localhost:8080', 'http://localhost:3000', 'http://localhost:5173']; // ← Correction : supprimé la duplication
  
  console.log(`Configuring CORS with origins:`, frontendUrls);

  // Middleware CORS manuel - SEUL système CORS actif
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    console.log('🌐 CORS - Origin received:', origin);
    
    // Permettre explicitement localhost:8080
    if (origin === 'http://localhost:8080' || origin === 'http://localhost:3000' || origin === 'http://localhost:5173') {
      res.setHeader('Access-Control-Allow-Origin', origin);
      console.log('✅ CORS - Origin allowed:', origin);
    }
    
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,ngrok-skip-browser-warning,X-CSRF-Token');
    
    // Répondre immédiatement aux requêtes OPTIONS
    if (req.method === 'OPTIONS') {
      console.log('🔧 CORS - OPTIONS preflight handled');
      res.status(200).end();
      return;
    }
    
    next();
  });
  
  // ⚠️ COMMENTÉ - Conflit avec le middleware manuel ci-dessus
  /*
  app.enableCors({
    origin: frontendUrls, // Specific origins for better security
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'csrf-token', 'CSRF-Token', 'X-Requested-With', 'ngrok-skip-browser-warning'],
    exposedHeaders: ['X-CSRF-Token', 'csrf-token'],
    maxAge: 3600,
  });
  */
  
  // Apply rate limiting globally
  const rateLimiterMiddleware = new RateLimiterMiddleware();
  app.use((req, res, next) => rateLimiterMiddleware.use(req, res, next));
  
  // Swagger API documentation
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Admin Dashboard API')
      .setDescription('Admin Dashboard API documentation')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }
  
  // Start the application
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  // Log de démarrage
  logger.log(`Application is running on port ${port}`);
  logger.log(`WebSocket server is configured and ready`);
}

bootstrap();