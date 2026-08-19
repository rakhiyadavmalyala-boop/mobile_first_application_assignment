import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v2 as cloudinary } from 'cloudinary';

export interface UploadedFileResult {
  url: string;
  originalName: string;
  size: number;
  mimeType: string;
  provider: string;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private uploadDir: string;

  constructor(private configService: ConfigService) {
    this.initStorage();
  }

  private initStorage() {
    this.uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }

    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.logger.log('Cloudinary storage provider initialized.');
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<UploadedFileResult> {
    if (!file) {
      throw new BadRequestException('No file provided for upload');
    }

    const provider = this.configService.get<string>('STORAGE_PROVIDER', 'local');

    // Cloudinary upload
    if (provider === 'cloudinary') {
      const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
      if (cloudName) {
        try {
          const result = await new Promise<any>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              { folder: 'taskmaster_attachments', resource_type: 'auto' },
              (error, res) => {
                if (error) return reject(error);
                resolve(res);
              },
            );
            uploadStream.end(file.buffer);
          });

          this.logger.log(`File uploaded to Cloudinary: ${result.secure_url}`);
          return {
            url: result.secure_url,
            originalName: file.originalname,
            size: file.size,
            mimeType: file.mimetype,
            provider: 'cloudinary',
          };
        } catch (error) {
          this.logger.error(`Cloudinary upload failed: ${error.message}`, error.stack);
          // Fall back to local if Cloudinary fails
        }
      }
    }

    // Local Disk Upload
    const sanitizedFilename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = path.join(this.uploadDir, sanitizedFilename);

    if (file.buffer) {
      fs.writeFileSync(filePath, file.buffer);
    }

    const port = this.configService.get<number>('PORT', 5000);
    const host = this.configService.get<string>('API_HOST', `http://localhost:${port}`);
    const fileUrl = `${host}/uploads/${sanitizedFilename}`;

    this.logger.log(`File stored locally: ${fileUrl}`);

    return {
      url: fileUrl,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
      provider: 'local',
    };
  }
}
