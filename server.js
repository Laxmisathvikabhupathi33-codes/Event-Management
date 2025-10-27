const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: 'eventmanagementsecret',
  resave: false,
  saveUninitialized: true
}));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// SQLite database setup
const db = new sqlite3.Database('./eventmanagement.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    // Create tables if they don't exist
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      hallticketno TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      contactno TEXT NOT NULL
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS organizers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      contactno TEXT NOT NULL
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      date TEXT NOT NULL,
      place TEXT NOT NULL,
      agenda TEXT,
      organizer TEXT NOT NULL,
      participants TEXT DEFAULT '[]',
      rewardType TEXT DEFAULT 'certificate'
    )`);
    // Add rewardType column if it doesn't exist
    db.run(`ALTER TABLE events ADD COLUMN rewardType TEXT DEFAULT 'certificate'`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('Error adding rewardType column:', err.message);
      }
    });
    db.run(`CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentEmail TEXT NOT NULL,
      certificatePath TEXT NOT NULL,
      organizer TEXT NOT NULL
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentEmail TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  }
});

// Helper functions for database operations
function getAllStudents(callback) {
  db.all('SELECT * FROM students', [], (err, rows) => {
    if (err) {
      console.error(err.message);
      callback([]);
    } else {
      callback(rows);
    }
  });
}

function getAllOrganizers(callback) {
  db.all('SELECT * FROM organizers', [], (err, rows) => {
    if (err) {
      console.error(err.message);
      callback([]);
    } else {
      callback(rows);
    }
  });
}

function getAllEvents(callback) {
  db.all('SELECT * FROM events', [], (err, rows) => {
    if (err) {
      console.error(err.message);
      callback([]);
    } else {
      callback(rows.map(row => {
        const event = { ...row, participants: JSON.parse(row.participants) };
        if (event.agenda) {
          event.schedule = event.agenda.split(', ').map(item => {
            const parts = item.split(' - ');
            if (parts.length === 4) {
              return { time: parts[0], activity: parts[1], duration: parts[2], description: parts[3] };
            } else {
              return { time: parts[0], activity: parts[1], duration: '', description: '' };
            }
          });
        } else {
          event.schedule = [];
        }
        return event;
      }));
    }
  });
}

function getAllCertificates(callback) {
  db.all('SELECT * FROM certificates', [], (err, rows) => {
    if (err) {
      console.error(err.message);
      callback([]);
    } else {
      callback(rows);
    }
  });
}

function getNotificationsForStudent(studentEmail, callback) {
  db.all('SELECT * FROM notifications WHERE studentEmail = ? ORDER BY createdAt DESC', [studentEmail], (err, rows) => {
    if (err) {
      console.error(err.message);
      callback([]);
    } else {
      callback(rows);
    }
  });
}

// Routes
app.get('/', (req, res) => {
  res.render('index');
});

app.get('/student-login', (req, res) => {
  res.render('student-login');
});

app.get('/organizer-login', (req, res) => {
  res.render('organizer-login');
});

app.get('/student-register', (req, res) => {
  res.render('student-register');
});

app.get('/organizer-register', (req, res) => {
  res.render('organizer-register');
});

app.post('/student-login', (req, res) => {
  const { email, hallticketno } = req.body;
  db.get('SELECT * FROM students WHERE email = ? AND hallticketno = ?', [email, hallticketno], (err, row) => {
    if (err) {
      console.error(err.message);
      res.render('student-login', { error: 'Database error' });
    } else if (row) {
      req.session.user = { type: 'student', ...row };
      res.redirect('/student-dashboard');
    } else {
      res.render('student-login', { error: 'Invalid credentials' });
    }
  });
});

app.post('/organizer-login', (req, res) => {
  const { email, username } = req.body;
  db.get('SELECT * FROM organizers WHERE email = ? AND username = ?', [email, username], (err, row) => {
    if (err) {
      console.error(err.message);
      res.render('organizer-login', { error: 'Database error' });
    } else if (row) {
      req.session.user = { type: 'organizer', ...row };
      res.redirect('/organizer-dashboard');
    } else {
      res.render('organizer-login', { error: 'Invalid credentials' });
    }
  });
});

app.post('/student-register', (req, res) => {
  const { name, hallticketno, email, contactno } = req.body;
  db.run('INSERT INTO students (name, hallticketno, email, contactno) VALUES (?, ?, ?, ?)', [name, hallticketno, email, contactno], function(err) {
    if (err) {
      console.error(err.message);
      res.render('student-register', { error: 'Registration failed. Email or hall ticket number may already exist.' });
    } else {
      res.redirect('/student-login');
    }
  });
});

app.post('/organizer-register', (req, res) => {
  const { username, email, contactno } = req.body;
  db.run('INSERT INTO organizers (username, email, contactno) VALUES (?, ?, ?)', [username, email, contactno], function(err) {
    if (err) {
      console.error(err.message);
      res.render('organizer-register', { error: 'Registration failed. Email or username may already exist.' });
    } else {
      res.redirect('/organizer-login');
    }
  });
});

app.get('/student-dashboard', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'student') {
    return res.redirect('/');
  }
  const user = req.session.user;
  getAllEvents((allEvents) => {
    getAllCertificates((allCertificates) => {
      const userCertificates = allCertificates.filter(c => c.studentEmail === user.email);
      getNotificationsForStudent(user.email, (notifications) => {
        res.render('student-dashboard', { user, events: allEvents, certificates: userCertificates, notifications });
      });
    });
  });
});

app.get('/organizer-dashboard', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const user = req.session.user;
  getAllEvents((allEvents) => {
    getAllStudents((allStudents) => {
      const userEvents = allEvents.filter(e => e.organizer === user.username).map(event => {
        const participantsDetails = event.participants.map(email => {
          const student = allStudents.find(s => s.email === email);
          return student ? { name: student.name, hallticketno: student.hallticketno, contactno: student.contactno } : null;
        }).filter(p => p !== null);
        return { ...event, participantsDetails };
      });
      const uploaded = req.query.uploaded === 'true';
      res.render('organizer-dashboard', { user, events: userEvents, uploaded });
    });
  });
});

app.post('/create-event', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const { name, time, date, place, rewardType } = req.body;
  const schedule = [];
  let i = 0;
  while (true) {
    const timeItem = req.body[`schedule_time_${i}`];
    const activity = req.body[`schedule_activity_${i}`];
    if (timeItem && activity) {
      schedule.push({ time: timeItem, activity });
      i++;
    } else {
      break;
    }
  }
  const agenda = schedule.map(item => `${item.time} - ${item.activity}`).join(', ');
  db.run('INSERT INTO events (name, time, date, place, agenda, organizer, participants, rewardType) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [name, time, date, place, agenda, req.session.user.username, '[]', rewardType || 'certificate'], function(err) {
    if (err) {
      console.error(err.message);
      res.redirect('/organizer-dashboard?error=creation_failed');
    } else {
      res.redirect('/organizer-dashboard?created=true');
    }
  });
});

app.post('/delete-event/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const eventId = req.params.id;
  db.run('DELETE FROM events WHERE id = ? AND organizer = ?', [eventId, req.session.user.username], function(err) {
    if (err) {
      console.error(err.message);
    }
    res.redirect('/organizer-dashboard');
  });
});

app.post('/register-event/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'student') {
    return res.redirect('/');
  }
  const eventId = req.params.id;
  db.get('SELECT participants FROM events WHERE id = ?', [eventId], (err, row) => {
    if (err) {
      console.error(err.message);
      res.redirect('/student-dashboard');
    } else if (row) {
      const participants = JSON.parse(row.participants);
      if (!participants.includes(req.session.user.email)) {
        participants.push(req.session.user.email);
        db.run('UPDATE events SET participants = ? WHERE id = ?', [JSON.stringify(participants), eventId], function(err) {
          if (err) {
            console.error(err.message);
          }
          res.redirect('/student-dashboard?registered=true');
        });
      } else {
        res.redirect('/student-dashboard');
      }
    } else {
      res.redirect('/student-dashboard');
    }
  });
});

app.post('/unregister-event/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'student') {
    return res.redirect('/');
  }
  const eventId = req.params.id;
  db.get('SELECT participants, date, time FROM events WHERE id = ?', [eventId], (err, row) => {
    if (err) {
      console.error(err.message);
      res.redirect('/student-dashboard');
    } else if (row) {
      const participants = JSON.parse(row.participants);
      const eventDate = new Date(row.date + ' ' + row.time);
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);

      // Only allow unregistering if event is more than 1 day away
      if (eventDate > tomorrow && participants.includes(req.session.user.email)) {
        const index = participants.indexOf(req.session.user.email);
        if (index > -1) {
          participants.splice(index, 1);
          db.run('UPDATE events SET participants = ? WHERE id = ?', [JSON.stringify(participants), eventId], function(err) {
            if (err) {
              console.error(err.message);
            }
            res.redirect('/student-dashboard?unregistered=true');
          });
        } else {
          res.redirect('/student-dashboard');
        }
      } else {
        res.redirect('/student-dashboard');
      }
    } else {
      res.redirect('/student-dashboard');
    }
  });
});

app.post('/delete-notification/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'student') {
    return res.redirect('/');
  }
  const notificationId = req.params.id;
  db.run('DELETE FROM notifications WHERE id = ? AND studentEmail = ?', [notificationId, req.session.user.email], function(err) {
    if (err) {
      console.error(err.message);
    }
    res.redirect('/student-dashboard');
  });
});

app.post('/upload-certificate', upload.single('certificate'), (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const { studentEmail } = req.body;
  const certificatePath = req.file ? `/uploads/${req.file.filename}` : null;
  if (certificatePath) {
    db.run('INSERT INTO certificates (studentEmail, certificatePath, organizer) VALUES (?, ?, ?)', [studentEmail, certificatePath, req.session.user.username], function(err) {
      if (err) {
        console.error(err.message);
      }
      res.redirect('/organizer-dashboard?uploaded=true');
    });
  } else {
    res.redirect('/organizer-dashboard');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.get('/edit-event/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const eventId = req.params.id;
  db.get('SELECT * FROM events WHERE id = ? AND organizer = ?', [eventId, req.session.user.username], (err, row) => {
    if (err) {
      console.error(err.message);
      res.redirect('/organizer-dashboard');
    } else if (row) {
      const event = { ...row, participants: JSON.parse(row.participants) };
      if (event.agenda) {
        event.schedule = event.agenda.split(', ').map(item => {
          const parts = item.split(' - ');
          return { time: parts[0], activity: parts[1] };
        });
      } else {
        event.schedule = [];
      }
      res.render('edit-event', { user: req.session.user, event });
    } else {
      res.redirect('/organizer-dashboard');
    }
  });
});

app.post('/update-event/:id', (req, res) => {
  if (!req.session.user || req.session.user.type !== 'organizer') {
    return res.redirect('/');
  }
  const eventId = req.params.id;
  const { name, time, date, place, rewardType } = req.body;
  const schedule = [];
  let i = 0;
  while (true) {
    const timeItem = req.body[`schedule_time_${i}`];
    const activity = req.body[`schedule_activity_${i}`];
    if (timeItem && activity) {
      schedule.push({ time: timeItem, activity });
      i++;
    } else {
      break;
    }
  }
  const agenda = schedule.map(item => `${item.time} - ${item.activity}`).join(', ');
  db.get('SELECT participants FROM events WHERE id = ? AND organizer = ?', [eventId, req.session.user.username], (err, row) => {
    if (err) {
      console.error(err.message);
      res.redirect('/organizer-dashboard');
    } else if (row) {
      const participants = JSON.parse(row.participants);
      db.run('UPDATE events SET name = ?, time = ?, date = ?, place = ?, agenda = ?, rewardType = ? WHERE id = ? AND organizer = ?', [name, time, date, place, agenda, rewardType || 'certificate', eventId, req.session.user.username], function(err) {
        if (err) {
          console.error(err.message);
        } else {
          // Notify participants about the update
          participants.forEach(email => {
            const message = `The event "${name}" has been updated. New date: ${date}, time: ${time}, place: ${place}.`;
            db.run('INSERT INTO notifications (studentEmail, message) VALUES (?, ?)', [email, message], function(err) {
              if (err) {
                console.error('Error inserting notification:', err.message);
              }
            });
          });
        }
        res.redirect('/organizer-dashboard?updated=true');
      });
    } else {
      res.redirect('/organizer-dashboard');
    }
  });
});

app.get('/test-animations', (req, res) => {
  res.sendFile(path.join(__dirname, 'test_animations.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
