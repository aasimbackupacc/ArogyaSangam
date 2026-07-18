import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as crypto from 'crypto';
import { extname } from 'path';

@Injectable()
export class UploadService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    // These should be configured in your environment or AWS EC2 IAM role
    this.bucketName = process.env.AWS_S3_BUCKET_NAME || 'doctor-saas-uploads';
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'ap-south-1',
      // If deployed on EC2 with IAM roles, credentials are automatically inferred.
      // For local development, it falls back to AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.
    });
  }

  async uploadFile(fileBuffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const fileExtension = extname(originalName);
    const uniqueFileName = `${crypto.randomUUID()}${fileExtension}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: uniqueFileName,
        Body: fileBuffer,
        ContentType: mimeType,
      });

      await this.s3Client.send(command);

      // Return the public S3 URL (assuming bucket policy allows public read)
      return `https://${this.bucketName}.s3.${process.env.AWS_REGION || 'ap-south-1'}.amazonaws.com/${uniqueFileName}`;
    } catch (error) {
      console.error('Error uploading file to S3:', error);
      throw new InternalServerErrorException('Failed to upload file to cloud storage');
    }
  }
}
