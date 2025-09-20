const express = require('express');
const { db } = require('../config/firebase');
const { verifyToken, requireRole } = require('../middleware/auth');
const TimetableGenerator = require('../services/timetableGenerator');

const router = express.Router();
const timetableGenerator = new TimetableGenerator();

/**
 * POST /timetable/generate
 * Authority submits teachers, subjects, classes and generates timetable
 */
router.post('/generate', verifyToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const { teachers, subjects, classes, constraints } = req.body;
    
    // Validate input
    if (!teachers || !subjects || !classes || 
        !Array.isArray(teachers) || !Array.isArray(subjects) || !Array.isArray(classes)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input: teachers, subjects, and classes must be arrays'
      });
    }
    
    // Generate timetable using greedy algorithm
    const generatedTimetable = timetableGenerator.generateTimetable({
      teachers, subjects, classes, constraints
    });
    
    // Validate for conflicts
    const conflicts = timetableGenerator.validateTimetable(generatedTimetable);
    
    if (conflicts.length > 0) {
      console.warn('Generated timetable has conflicts:', conflicts);
    }
    
    // Save to Firestore
    const batch = db.batch();
    const timetableId = `timetable_${Date.now()}`;
    
    generatedTimetable.forEach(entry => {
      const docRef = db.collection('timetables').doc(`${timetableId}_${entry.id}`);
      batch.set(docRef, {
        ...entry,
        timetableId,
        createdBy: req.user.uid,
        updatedAt: new Date().toISOString()
      });
    });
    
    // Save metadata
    const metadataRef = db.collection('timetable_metadata').doc(timetableId);
    batch.set(metadataRef, {
      id: timetableId,
      createdBy: req.user.uid,
      createdAt: new Date().toISOString(),
      teachers,
      subjects,
      classes,
      constraints,
      conflicts,
      totalEntries: generatedTimetable.length
    });
    
    await batch.commit();
    
    res.json({
      success: true,
      message: 'Timetable generated successfully',
      timetableId,
      totalEntries: generatedTimetable.length,
      conflicts: conflicts.length,
      timetable: generatedTimetable
    });
    
  } catch (error) {
    console.error('Timetable generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate timetable'
    });
  }
});

/**
 * GET /timetable/student/:id
 * Return timetable for a student (by classId or studentId)
 */
router.get('/student/:id', verifyToken, async (req, res) => {
  try {
    const studentId = req.params.id;
    let classId = studentId;
    
    // If it's a student's UID, get their classId
    if (studentId === req.user.uid || req.user.role === 'student') {
      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (userDoc.exists) {
        classId = userDoc.data().classId || studentId;
      }
    }
    
    // Get all timetable entries for this class
    const snapshot = await db.collection('timetables')
      .where('classId', '==', classId)
      .get();
    
    if (snapshot.empty) {
      return res.json({
        success: true,
        message: 'No timetable found for this student',
        timetable: []
      });
    }
    
    const timetableEntries = [];
    snapshot.forEach(doc => {
      timetableEntries.push({ id: doc.id, ...doc.data() });
    });
    
    // Sort by day and time
    const sortedTimetable = timetableGenerator.getStudentTimetable(timetableEntries, classId);
    
    res.json({
      success: true,
      classId,
      timetable: sortedTimetable
    });
    
  } catch (error) {
    console.error('Student timetable fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch student timetable'
    });
  }
});

/**
 * GET /timetable/teacher/:id
 * Return timetable for a teacher
 */
router.get('/teacher/:id', verifyToken, async (req, res) => {
  try {
    const teacherId = req.params.id;
    
    // Authorize: teachers can only see their own timetable unless admin/authority
    if (req.user.role === 'teacher' && teacherId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this teacher\'s timetable'
      });
    }
    
    // Get all timetable entries for this teacher
    const snapshot = await db.collection('timetables')
      .where('teacherId', '==', teacherId)
      .get();
    
    if (snapshot.empty) {
      return res.json({
        success: true,
        message: 'No timetable found for this teacher',
        timetable: []
      });
    }
    
    const timetableEntries = [];
    snapshot.forEach(doc => {
      timetableEntries.push({ id: doc.id, ...doc.data() });
    });
    
    // Sort by day and time
    const sortedTimetable = timetableGenerator.getTeacherTimetable(timetableEntries, teacherId);
    
    res.json({
      success: true,
      teacherId,
      timetable: sortedTimetable
    });
    
  } catch (error) {
    console.error('Teacher timetable fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch teacher timetable'
    });
  }
});

/**
 * GET /timetable/all
 * Return all timetables (authority only)
 */
router.get('/all', verifyToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const { timetableId } = req.query;
    
    let query = db.collection('timetables');
    
    if (timetableId) {
      query = query.where('timetableId', '==', timetableId);
    }
    
    const snapshot = await query.get();
    
    const timetables = [];
    snapshot.forEach(doc => {
      timetables.push({ id: doc.id, ...doc.data() });
    });
    
    // Get metadata if specific timetableId requested
    let metadata = null;
    if (timetableId) {
      const metadataDoc = await db.collection('timetable_metadata').doc(timetableId).get();
      if (metadataDoc.exists) {
        metadata = metadataDoc.data();
      }
    }
    
    res.json({
      success: true,
      totalEntries: timetables.length,
      metadata,
      timetables
    });
    
  } catch (error) {
    console.error('All timetables fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetables'
    });
  }
});

/**
 * PUT /timetable/:id
 * Update a specific timetable entry (authority only)
 */
router.put('/:id', verifyToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const entryId = req.params.id;
    const updateData = req.body;
    
    // Add metadata
    updateData.updatedAt = new Date().toISOString();
    updateData.updatedBy = req.user.uid;
    
    await db.collection('timetables').doc(entryId).update(updateData);
    
    res.json({
      success: true,
      message: 'Timetable entry updated successfully'
    });
    
  } catch (error) {
    console.error('Timetable update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update timetable entry'
    });
  }
});

/**
 * DELETE /timetable/:id
 * Delete a specific timetable entry (authority only)
 */
router.delete('/:id', verifyToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const entryId = req.params.id;
    
    await db.collection('timetables').doc(entryId).delete();
    
    res.json({
      success: true,
      message: 'Timetable entry deleted successfully'
    });
    
  } catch (error) {
    console.error('Timetable deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete timetable entry'
    });
  }
});

/**
 * GET /timetable/metadata
 * Get all timetable metadata (authority only)
 */
router.get('/metadata', verifyToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const snapshot = await db.collection('timetable_metadata').get();
    
    const metadata = [];
    snapshot.forEach(doc => {
      metadata.push({ id: doc.id, ...doc.data() });
    });
    
    res.json({
      success: true,
      metadata
    });
    
  } catch (error) {
    console.error('Metadata fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch timetable metadata'
    });
  }
});

module.exports = router;