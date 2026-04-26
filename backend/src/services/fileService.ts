import pool from '../config/database';
import logger from '../utils/logger';
import path from 'path';
import fs from 'fs/promises';

interface FileUpload {
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
}

interface Attachment {
  id: number;
  messageId: string;
  sessionId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  uploadedBy: 'customer' | 'agent';
  uploaderId: number;
  createdAt: Date;
}

class FileService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(__dirname, '../../uploads');
    this.ensureUploadDir();
  }

  private async ensureUploadDir(): Promise<void> {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      logger.error('Error creating upload directory:', error);
    }
  }

  // Save file metadata to database
  async saveAttachment(
    messageId: string,
    sessionId: string,
    fileData: FileUpload,
    uploadedBy: 'customer' | 'agent',
    uploaderId: number
  ): Promise<Attachment> {
    try {
      const result = await pool.query(
        `INSERT INTO attachments 
         (message_id, session_id, file_name, file_type, file_size, file_url, uploaded_by, uploader_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          messageId,
          sessionId,
          fileData.fileName,
          fileData.fileType,
          fileData.fileSize,
          fileData.fileUrl,
          uploadedBy,
          uploaderId,
        ]
      );
      return result.rows[0];
    } catch (error) {
      logger.error('Error saving attachment:', error);
      throw error;
    }
  }

  // Get attachments for a session
  async getSessionAttachments(sessionId: string): Promise<Attachment[]> {
    try {
      const result = await pool.query(
        `SELECT * FROM attachments WHERE session_id = $1 ORDER BY created_at ASC`,
        [sessionId]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting session attachments:', error);
      throw error;
    }
  }

  // Get attachment by ID
  async getAttachmentById(id: number): Promise<Attachment | null> {
    try {
      const result = await pool.query(
        `SELECT * FROM attachments WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error getting attachment:', error);
      throw error;
    }
  }

  // Validate file type
  isValidFileType(mimetype: string): boolean {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
    ];
    return allowedTypes.includes(mimetype);
  }

  // Validate file size (max 10MB)
  isValidFileSize(size: number): boolean {
    const maxSize = 10 * 1024 * 1024; // 10MB
    return size <= maxSize;
  }

  // Generate unique filename
  generateFileName(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const ext = path.extname(originalName);
    const name = path.basename(originalName, ext);
    return `${name}_${timestamp}_${random}${ext}`;
  }

  // Get upload directory
  getUploadDir(): string {
    return this.uploadDir;
  }

  // Delete file from filesystem
  async deleteFile(filePath: string): Promise<void> {
    try {
      const fullPath = path.join(this.uploadDir, path.basename(filePath));
      await fs.unlink(fullPath);
      logger.info(`File deleted: ${fullPath}`);
    } catch (error) {
      logger.error('Error deleting file:', error);
      throw error;
    }
  }

  // Delete attachment from database and filesystem
  async deleteAttachment(id: number): Promise<void> {
    try {
      const attachment = await this.getAttachmentById(id);
      if (attachment) {
        // Delete from filesystem
        await this.deleteFile(attachment.fileUrl);
        
        // Delete from database
        await pool.query(`DELETE FROM attachments WHERE id = $1`, [id]);
        logger.info(`Attachment deleted: ${id}`);
      }
    } catch (error) {
      logger.error('Error deleting attachment:', error);
      throw error;
    }
  }
}

export default new FileService();
