import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fileService from '../services/fileService';
import logger from '../utils/logger';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, fileService.getUploadDir());
  },
  filename: (req, file, cb) => {
    const uniqueName = fileService.generateFileName(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (fileService.isValidFileType(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

class FileController {
  // Multer middleware
  uploadMiddleware = upload.single('file');

  // Upload file
  async uploadFile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, error: 'No file uploaded' });
        return;
      }

      const { sessionId, uploadedBy, uploaderId, messageId } = req.body;

      if (!sessionId || !uploadedBy || !uploaderId || !messageId) {
        res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: sessionId, uploadedBy, uploaderId, messageId' 
        });
        return;
      }

      const fileData = {
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        fileUrl: `/uploads/${req.file.filename}`,
      };

      const attachment = await fileService.saveAttachment(
        messageId,
        sessionId,
        fileData,
        uploadedBy,
        parseInt(uploaderId)
      );

      res.json({ 
        success: true, 
        attachment,
        fileUrl: fileData.fileUrl 
      });
    } catch (error) {
      logger.error('File upload error:', error);
      res.status(500).json({ success: false, error: 'Failed to upload file' });
    }
  }

  // Get session attachments
  async getSessionAttachments(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const attachments = await fileService.getSessionAttachments(sessionId);
      res.json({ success: true, attachments });
    } catch (error) {
      logger.error('Get attachments error:', error);
      res.status(500).json({ success: false, error: 'Failed to get attachments' });
    }
  }

  // Get attachment by ID
  async getAttachment(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const attachment = await fileService.getAttachmentById(id);
      
      if (!attachment) {
        res.status(404).json({ success: false, error: 'Attachment not found' });
        return;
      }
      
      res.json({ success: true, attachment });
    } catch (error) {
      logger.error('Get attachment error:', error);
      res.status(500).json({ success: false, error: 'Failed to get attachment' });
    }
  }

  // Delete attachment
  async deleteAttachment(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      await fileService.deleteAttachment(id);
      res.json({ success: true, message: 'Attachment deleted' });
    } catch (error) {
      logger.error('Delete attachment error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete attachment' });
    }
  }
}

export default new FileController();
