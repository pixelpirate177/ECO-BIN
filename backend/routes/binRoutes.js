import express from 'express';
import { getBins, disposeWaste } from '../controllers/binController.js';

const router = express.Router();

router.get('/', getBins);
router.post('/dispose', disposeWaste);

export default router;
