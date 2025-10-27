const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./eventmanagement.db');

// Delete events with names containing "Test Event", "Updated Test", "Test Event schedule"
db.run("DELETE FROM events WHERE name LIKE '%Test Event%' OR name LIKE '%Updated Test%' OR name LIKE '%Test Event schedule%'", function(err) {
  if (err) {
    console.error('Error deleting test events:', err);
  } else {
    console.log(`Deleted ${this.changes} test events`);
  }
  db.close();
});
