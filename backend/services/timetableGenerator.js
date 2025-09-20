class TimetableGenerator {
  constructor() {
    this.timeSlots = ['09:00-10:00', '10:00-11:00', '11:30-12:30', '12:30-13:30', '14:30-15:30', '15:30-16:30'];
    this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  }

  /**
   * Generate timetable using greedy algorithm
   * @param {Object} data - Contains teachers, subjects, classes, and constraints
   * @returns {Array} Generated timetable entries
   */
  generateTimetable(data) {
    const { teachers, subjects, classes, constraints = {} } = data;
    
    // Initialize data structures
    const timetable = [];
    const teacherSchedule = {}; // teacherId -> {day: {timeSlot: true}}
    const classSchedule = {}; // classId -> {day: {timeSlot: true}}
    const subjectHours = {}; // subjectId -> remaining hours
    
    // Initialize schedules
    teachers.forEach(teacher => {
      teacherSchedule[teacher.id] = {};
      this.days.forEach(day => {
        teacherSchedule[teacher.id][day] = {};
      });
    });
    
    classes.forEach(cls => {
      classSchedule[cls.id] = {};
      this.days.forEach(day => {
        classSchedule[cls.id][day] = {};
      });
    });
    
    // Initialize subject hours (default 4 hours per week per subject)
    subjects.forEach(subject => {
      subjectHours[subject.id] = constraints.hoursPerSubject || 4;
    });

    // Greedy allocation
    for (let day of this.days) {
      for (let timeSlot of this.timeSlots) {
        for (let cls of classes) {
          // Find available subject and teacher for this class
          const assignment = this.findBestAssignment(
            cls, 
            day, 
            timeSlot, 
            subjects, 
            teachers, 
            teacherSchedule, 
            classSchedule, 
            subjectHours
          );
          
          if (assignment) {
            // Create timetable entry
            const entry = {
              id: `${cls.id}_${day}_${timeSlot}`,
              classId: cls.id,
              className: cls.name,
              subjectId: assignment.subject.id,
              subjectName: assignment.subject.name,
              teacherId: assignment.teacher.id,
              teacherName: assignment.teacher.name,
              day: day,
              timeSlot: timeSlot,
              room: cls.room || `Room-${cls.id}`,
              createdAt: new Date().toISOString()
            };
            
            timetable.push(entry);
            
            // Update schedules
            teacherSchedule[assignment.teacher.id][day][timeSlot] = true;
            classSchedule[cls.id][day][timeSlot] = true;
            
            // Decrease subject hours
            subjectHours[assignment.subject.id]--;
          }
        }
      }
    }
    
    return timetable;
  }
  
  /**
   * Find the best teacher-subject assignment for a given slot
   */
  findBestAssignment(cls, day, timeSlot, subjects, teachers, teacherSchedule, classSchedule, subjectHours) {
    // Skip if class already has something scheduled
    if (classSchedule[cls.id][day][timeSlot]) {
      return null;
    }
    
    // Find subjects that still need hours and are assigned to this class
    const availableSubjects = subjects.filter(subject => 
      subjectHours[subject.id] > 0 && 
      (subject.classIds?.includes(cls.id) || !subject.classIds)
    );
    
    if (availableSubjects.length === 0) return null;
    
    // Try to find an available teacher for each subject
    for (let subject of availableSubjects) {
      const availableTeachers = teachers.filter(teacher => 
        (teacher.subjectIds?.includes(subject.id) || teacher.subjects?.includes(subject.name)) &&
        !teacherSchedule[teacher.id][day][timeSlot]
      );
      
      if (availableTeachers.length > 0) {
        // Use first available teacher (greedy approach)
        return {
          subject: subject,
          teacher: availableTeachers[0]
        };
      }
    }
    
    return null;
  }
  
  /**
   * Get timetable for a specific student (by class)
   */
  getStudentTimetable(timetable, studentClassId) {
    return timetable.filter(entry => entry.classId === studentClassId)
      .sort((a, b) => {
        const dayOrder = this.days.indexOf(a.day) - this.days.indexOf(b.day);
        if (dayOrder !== 0) return dayOrder;
        return this.timeSlots.indexOf(a.timeSlot) - this.timeSlots.indexOf(b.timeSlot);
      });
  }
  
  /**
   * Get timetable for a specific teacher
   */
  getTeacherTimetable(timetable, teacherId) {
    return timetable.filter(entry => entry.teacherId === teacherId)
      .sort((a, b) => {
        const dayOrder = this.days.indexOf(a.day) - this.days.indexOf(b.day);
        if (dayOrder !== 0) return dayOrder;
        return this.timeSlots.indexOf(a.timeSlot) - this.timeSlots.indexOf(b.timeSlot);
      });
  }
  
  /**
   * Validate timetable for conflicts
   */
  validateTimetable(timetable) {
    const conflicts = [];
    const teacherSlots = {};
    const classSlots = {};
    
    timetable.forEach(entry => {
      const slotKey = `${entry.day}_${entry.timeSlot}`;
      
      // Check teacher conflicts
      if (teacherSlots[entry.teacherId]) {
        if (teacherSlots[entry.teacherId][slotKey]) {
          conflicts.push({
            type: 'teacher_conflict',
            teacherId: entry.teacherId,
            day: entry.day,
            timeSlot: entry.timeSlot
          });
        }
      } else {
        teacherSlots[entry.teacherId] = {};
      }
      teacherSlots[entry.teacherId][slotKey] = true;
      
      // Check class conflicts
      if (classSlots[entry.classId]) {
        if (classSlots[entry.classId][slotKey]) {
          conflicts.push({
            type: 'class_conflict',
            classId: entry.classId,
            day: entry.day,
            timeSlot: entry.timeSlot
          });
        }
      } else {
        classSlots[entry.classId] = {};
      }
      classSlots[entry.classId][slotKey] = true;
    });
    
    return conflicts;
  }
}

module.exports = TimetableGenerator;