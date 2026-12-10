const express = require('express');
const router = express.Router();
const {
  getMySections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  uploadSectionImage,
} = require('../controllers/sectionController');
const { authenticate } = require('../middleware/auth');
const { uploadPhoto } = require('../middleware/upload');

router.use(authenticate);

router.get('/', getMySections);
router.post('/upload-image', uploadPhoto.single('photo'), uploadSectionImage);
router.post('/', createSection);
router.put('/reorder', reorderSections);
router.put('/:id', updateSection);
router.delete('/:id', deleteSection);

module.exports = router;
