require("dotenv").config();
const app = require("./app");
const db = require("./database");
const bcrypt = require("bcryptjs");
const port = process.env.PORT || 5000;

async function seed() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM events").get().count;
  if (count === 0) {
    const insert = db.prepare(`INSERT INTO events(event_code,name,description,date,location,total_seats,available_tickets,price)
      VALUES(?,?,?,?,?,?,?,?)`);
    const rows = [
      ["MUSIC-2026","Music Concert","Live music event","2026-12-20","Chennai",200,200,500],
      ["TECH-2026","Tech Conference","Future of technology","2026-12-25","Coimbatore",150,150,800],
      ["COLLEGE-2026","College Fest","Campus celebration","2026-12-28","Madurai",300,300,300],
      ["COMEDY-2026","Comedy Show","Live entertainment","2026-12-30","Chennai",120,120,400],
      ["STARTUP-2027","Startup Meetup","Networking event","2027-01-05","Bangalore",100,100,600],
      ["DANCE-2027","Dance Festival","Live performance","2027-01-10","Trichy",180,180,350]
    ];
    const tx = db.transaction(() => rows.forEach(r => insert.run(...r)));
    tx();
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE email=?").get(email);
    if (!existing) {
      const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD,10);
      db.prepare("INSERT INTO users(name,email,password,role) VALUES(?,?,?,'admin')").run("Administrator",email,hash);
      console.log(`Admin account created: ${email}`);
    }
  }
}
seed().then(() => app.listen(port, () => console.log(`API running at http://localhost:${port}`)))
  .catch(error => { console.error(error); process.exit(1); });
