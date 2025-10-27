# Event Management Website TODO

## 1. Set up Node.js project
- [x] Create package.json with dependencies (express, ejs, body-parser, etc.)
- [x] Create server.js with basic Express setup and routes

## 2. Create login page (index.ejs) with two animated 3D blocks
- [x] Create views/index.ejs with HTML structure for login page
- [x] Add CSS for animated 3D blocks (Student and Organizer)
- [x] Add JS for block animations and navigation

## 3. Add login/register pages for students/organizers
- [x] Create views/student-login.ejs and views/organizer-login.ejs
- [x] Create views/student-register.ejs and views/organizer-register.ejs
- [x] Add forms with required fields (name, hallticketno, email, contactno for students; username, email, contactno for organizers)
- [x] Add "If not registered, register here" links

## 4. Create dashboard pages with placeholders
- [x] Create views/student-dashboard.ejs with "HI student name", upcoming events, certificates
- [x] Create views/organizer-dashboard.ejs with "HI organizer name", events list, certificates upload
- [x] Add placeholders for event creation/editing forms

## 5. Implement basic backend routing and in-memory data
- [x] Add routes for login, register, dashboards
- [x] Create in-memory data structures for users, events, certificates
- [x] Implement session management (simple in-memory for now)

## 6. Add CSS for colorful 3D styles, JS for animations/confetti
- [x] Create public/css/styles.css with colorful, attractive 3D designs
- [x] Create public/js/scripts.js for interactions, animations, confetti on certificates
- [x] Integrate Three.js or similar for 3D effects if needed

## Followup steps
- [x] Install dependencies (npm install)
- [x] Run server (node server.js)
- [x] Test pages with browser_action (cancelled by user)
