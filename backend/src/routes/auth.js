// src/routes/auth.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const CLIENT_ID = process.env.AIRTABLE_CLIENT_ID;
const CLIENT_SECRET = process.env.AIRTABLE_CLIENT_SECRET;
const CALLBACK = process.env.OAUTH_CALLBACK_URL;
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';

// helper: generate random state
function genState(len = 24) {
  return crypto.randomBytes(len).toString('hex');
}

// start oauth: redirect user to airtable with state
router.get('/airtable', (req, res) => {
  const state = genState(12);
  // store state in secure cookie (HttpOnly)
  // in dev you might not have HTTPS; set secure: false for localhost
  res.cookie('oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // change to true in production (requires HTTPS)
    maxAge: 5 * 60 * 1000 // 5 minutes
  });

  const redirect = `https://airtable.com/oauth2/v1/authorize?response_type=code&client_id=${encodeURIComponent(CLIENT_ID)}&redirect_uri=${encodeURIComponent(CALLBACK)}&state=${encodeURIComponent(state)}&scope=data.records:read%20data.records:write%20schema.bases:read`;
  return res.redirect(redirect);
});

// callback
router.get('/airtable/callback', async (req, res) => {
  const { code, state } = req.query;
  const storedState = req.cookies?.oauth_state;

  // validate state
  if (!state || !storedState || state !== storedState) {
    return res.status(400).send('Invalid or missing state parameter.');
  }

  if (!code) {
    return res.status(400).send('Missing authorization code.');
  }

  // clear the cookie once used
  res.clearCookie('oauth_state');

  try {
    const tokenRes = await axios.post('https://airtable.com/oauth2/v1/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: CALLBACK
      }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token, refresh_token, expires_in } = tokenRes.data;

    // OPTIONAL: call a user info endpoint if Airtable exposes one; otherwise store token
    let user = await User.findOne({ airtableUserId: tokenRes.data?.account_id || undefined });
    if (!user) {
      user = new User({
        airtableUserId: tokenRes.data?.account_id || undefined,
        accessToken: access_token,
        refreshToken: refresh_token,
        tokenExpiresAt: expires_in ? new Date(Date.now() + (expires_in * 1000)) : null,
        lastLoginAt: new Date()
      });
    } else {
      user.accessToken = access_token;
      user.refreshToken = refresh_token;
      user.tokenExpiresAt = expires_in ? new Date(Date.now() + (expires_in * 1000)) : null;
      user.lastLoginAt = new Date();
    }
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.redirect(`${FRONTEND}/?token=${token}`);
  } catch (err) {
    console.error('OAuth token exchange failed:', err?.response?.data || err);
    return res.status(500).send('OAuth token exchange failed');
  }
});

module.exports = router;
