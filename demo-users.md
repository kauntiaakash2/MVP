# Demo Users for Smart Classroom Timetable Scheduler

To test the system, you'll need to create users in your Firebase project. Here are sample users you can create:

## How to Create Users

1. Go to Firebase Console → Authentication → Users
2. Click "Add user" 
3. Enter email and password
4. Go to Firestore → Create collection "users"
5. Add documents with the user IDs and data below

## Sample Users

### 1. Authority/Admin User
```json
// Document ID: [Firebase Auth UID]
{
  "uid": "auth-uid-here",
  "name": "Dr. Sarah Wilson",
  "email": "admin@smartclassroom.edu", 
  "role": "authority",
  "department": "Administration",
  "phone": "+1234567890"
}
```

### 2. Teacher Users
```json
// Document ID: [Firebase Auth UID] 
{
  "uid": "teacher-uid-1",
  "name": "Prof. John Smith",
  "email": "john.smith@smartclassroom.edu",
  "role": "teacher", 
  "department": "Computer Science",
  "subjects": ["Data Structures", "Algorithms", "Database Systems"],
  "phone": "+1234567891"
}

// Document ID: [Firebase Auth UID]
{
  "uid": "teacher-uid-2", 
  "name": "Dr. Emily Johnson",
  "email": "emily.johnson@smartclassroom.edu",
  "role": "teacher",
  "department": "Mathematics", 
  "subjects": ["Calculus", "Linear Algebra", "Statistics"],
  "phone": "+1234567892"
}
```

### 3. Student Users  
```json
// Document ID: [Firebase Auth UID]
{
  "uid": "student-uid-1",
  "name": "Alex Chen",
  "email": "alex.chen@student.edu",
  "role": "student",
  "batch": "2024",
  "branch": "Computer Science",
  "classId": "cs_2024_a",
  "semester": 6,
  "rollNumber": "CS2024001"
}

// Document ID: [Firebase Auth UID] 
{
  "uid": "student-uid-2",
  "name": "Maria Garcia", 
  "email": "maria.garcia@student.edu",
  "role": "student",
  "batch": "2024",
  "branch": "Information Technology", 
  "classId": "it_2024_b",
  "semester": 4,
  "rollNumber": "IT2024015"
}
```

## Test Credentials

Use these credentials to test different roles:

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Authority | admin@smartclassroom.edu | admin123 | Full admin access, timetable generation |
| Teacher | john.smith@smartclassroom.edu | teacher123 | View teaching schedule |
| Student | alex.chen@student.edu | student123 | View personal timetable |

## Sample Data for Timetable Generation

When logged in as Authority, you can use this sample data:

### Teachers
- ID: john_smith, Name: Prof. John Smith, Subjects: Data Structures, Algorithms  
- ID: emily_johnson, Name: Dr. Emily Johnson, Subjects: Calculus, Statistics
- ID: david_brown, Name: Dr. David Brown, Subjects: Physics, Chemistry

### Subjects  
- ID: data_structures, Name: Data Structures, Classes: cs_2024_a
- ID: calculus, Name: Calculus I, Classes: cs_2024_a,math_2024_a
- ID: physics, Name: Physics I, Classes: cs_2024_a,ee_2024_b

### Classes
- ID: cs_2024_a, Name: CS 2024 Section A, Capacity: 40, Room: Lab-101
- ID: math_2024_a, Name: Math 2024 Section A, Capacity: 35, Room: Room-201  
- ID: ee_2024_b, Name: EE 2024 Section B, Capacity: 30, Room: Lab-203

## Quick Setup Steps

1. **Create Firebase Users**: Add users in Authentication with the emails above
2. **Add Firestore Documents**: Create user documents in "users" collection with proper role field
3. **Test Login**: Try logging in with different roles
4. **Generate Timetable**: Login as authority, add sample data, generate timetable
5. **View Results**: Login as student/teacher to see their respective dashboards

## Notes

- Make sure the `role` field exactly matches: "student", "teacher", or "authority" 
- Student users need `classId` field to see their timetable
- Teacher users should have matching IDs when creating timetable data
- The system will automatically route users based on their role after login