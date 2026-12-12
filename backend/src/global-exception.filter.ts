import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import * as fs from 'fs';
import { join } from 'path';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    try {
      fs.appendFileSync(
        join(process.cwd(), 'error.log'),
        new Date().toISOString() + '\n' + (exception?.stack || exception) + '\n\n',
      );
    } catch {
      // Never let error logging crash the HTTP error response
    }

    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    response.status(status).json({
      statusCode: status,
      message: exception?.message || 'Internal server error',
    });
  }
}
