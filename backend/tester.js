// tester.js - debug environment
require('dotenv').config();
console.log('cwd=', process.cwd());
console.log('__dirname=', __dirname);
console.log('NODE version=', process.version);
console.log('PORT=', process.env.PORT);
console.log('MONGO_URI (first 60 chars)=', (process.env.MONGO_URI || '').slice(0,60));
console.log('JWT_SECRET length=', (process.env.JWT_SECRET || '').length);
console.log('AIRTABLE_CLIENT_ID=', !!process.env.AIRTABLE_CLIENT_ID);
console.log('AIRTABLE_CLIENT_SECRET=', !!process.env.AIRTABLE_CLIENT_SECRET);
console.log('OAUTH_CALLBACK_URL=', process.env.OAUTH_CALLBACK_URL);
console.log('FRONTEND_URL=', process.env.FRONTEND_URL);
