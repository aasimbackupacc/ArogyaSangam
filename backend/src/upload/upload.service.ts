import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';
import { extname, join } from 'path';
import * as fs from 'fs';

@Injectable()
export class UploadService {
  private uploadsDir: string;

  constructor() {
    this.uploadsDir = join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async uploadFile(fileBuffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const fileExtension = extname(originalName);
    const uniqueFileName = `${crypto.randomUUID()}${fileExtension}`;

    try {
      const filePath = join(this.uploadsDir, uniqueFileName);
      await fs.promises.writeFile(filePath, fileBuffer);
      return `/uploads/${uniqueFileName}`;
    } catch (error) {
      console.error('Error uploading file locally:', error);
      throw new InternalServerErrorException('Failed to upload file to local storage');
    }
  }
}
