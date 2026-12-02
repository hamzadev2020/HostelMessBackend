import express from 'express';
import {
  listMembers,
  getMemberAccount,
  createMember,
  updateMember,
  deleteMember,
} from '../controllers/memberController.js';

const router = express.Router();

router.get('/', listMembers);
router.get('/:id', getMemberAccount);
router.post('/', createMember);
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

export default router;
