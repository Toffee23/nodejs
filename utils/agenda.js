// utils/agenda.js
const Agenda = require('agenda');
const BusinessCounter = require('../models/counterModel.js');

const agenda = new Agenda({
  db: { address: process.env.ONLINE_MONGO_URI, collection: 'agendaJobs' },
  // Changed to 1 minute. Checking every 10 seconds is unnecessary for daily jobs.
  processEvery: '1 minute', 
});

agenda.define('apply business growth boost', async () => {
  await BusinessCounter.findByIdAndUpdate(
    'business_growth',
    { $inc: { fakeGrowthOffset: 5 } },
    { upsert: true }
  );
  console.log('Applied +5 growth boost');
});

// Start agenda
(async () => {
  await agenda.start();
//   console.log('Agenda job scheduler started');

  // === KEY CHANGE HERE ===
  // This schedules the job to run every 24 hours
//   await agenda.every('24 hours', 'apply business growth boost');
})();

module.exports = agenda;