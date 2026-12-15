const express = require("express"), cors = require("cors"), webpush = require("web-push");
webpush.setVapidDetails("mailto:you@example.com", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
const app = express(), timers = {};
app.use(cors(), express.json());
app.post("/sync", (req, res) => {
  const { sub, jobs } = req.body, key = sub.endpoint;
  (timers[key] || []).forEach(clearTimeout);
  timers[key] = jobs.filter(j => j.at > Date.now() && j.at - Date.now() < 2e9).map(j =>
    setTimeout(() => webpush.sendNotification(sub, JSON.stringify(j)).catch(() => {}), j.at - Date.now()));
  res.json({ ok: 1 });
});
app.listen(process.env.PORT || 3000);