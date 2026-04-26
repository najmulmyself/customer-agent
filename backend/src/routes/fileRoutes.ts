import { Router } from 'express';
import fileController from '../controllers/fileController';

const router = Router();

// Upload file
router.post('/upload', fileController.uploadMiddleware, fileController.uploadFile);

// Get session attachments
router.get('/session/:sessionId', fileController.getSessionAttachments);

// Get attachment by ID
router.get('/:id', fileController.getAttachment);

// Delete attachment
router.delete('/:id', fileController.deleteAttachment);

export default router;
