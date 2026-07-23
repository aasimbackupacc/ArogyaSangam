import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import * as fs from 'fs';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    
    fs.appendFileSync('/Users/saalim/Desktop/doctor-saas/backend/error.log', new Date().toISOString() + '\\n' + (exception.stack || exception) + '\\n\\n');

    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    response.status(status).json({
      statusCode: status,
      message: exception.message || 'Internal server error',
    });
  }
}
