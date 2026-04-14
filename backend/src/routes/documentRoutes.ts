import express from 'express';
import {
  deleteDocument,
  getDocument,
  getDocuments,
  upload,
  uploadDocument,
} from '../controllers/documentController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authMiddleware);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', getDocument);
router.delete('/:id', deleteDocument);

export default router;