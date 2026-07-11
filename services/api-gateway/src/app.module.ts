import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'crypto';

@Module({
  imports: [LoggerModule.forRoot({
    pinoHttp: {
      // Log level
      level: process.env.LOG_LEVEL || 'info',
      // Automatic request logging
      autoLogging: true,
      // Request ID
      genReqId: (req) => {
        return ((req.headers['x-request-id'] as string) ?? (req.headers['x-correlation-id'] as string) ?? randomUUID());
      },

      // Base fields added to every log
      base: {
        service: process.env.SERVICE_NAME || 'api-gateway'
      },
      // Timestamp
      timestamp: true,
      // Serialize request/response
      serializers: {
        req(req) {
          return {
            id: req.id,
            method: req.method,
            url: req.url,
            remoteAddress: req.remoteAddress,
            remotePort: req.remotePort,
          };
        },

        res(res) {
          return {
            statusCode: res.statusCode,
          };
        },

        err(err) {
          return {
            type: err.name,
            message: err.message,
            stack: err.stack,
          };
        },
      },

      // Remove sensitive information
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.body.password',
          'req.body.confirmPassword',
          'req.body.token',
          'req.body.refreshToken',
          'req.body.accessToken',
          'req.body.secret',
          'req.body.otp',
        ],
        censor: '[REDACTED]',
      },

      // Custom properties on every request log
      customProps: (req) => ({
        requestId: req.id,
        correlationId:
          req.headers['x-correlation-id'] || req.id,
      }),

      // Success message
      customSuccessMessage(req, res) {
        return `${req.method} ${req.url} completed with ${res.statusCode}`;
      },

      // Error message
      customErrorMessage(req, res, error) {
        return `${req.method} ${req.url} failed (${res.statusCode}) - ${error.message}`;
      }
    },
  })],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
