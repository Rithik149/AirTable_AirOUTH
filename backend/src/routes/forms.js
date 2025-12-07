const express = require('express');
const router = express.Router();
const auth = require('../utils/authMiddleware');
const Form = require('../models/Form');
const Response = require('../models/Response');
const axios = require('axios');

// create a form
router.post('/forms', auth, async (req, res) => {
  const { title, airtableBaseId, airtableTableId, airtableTableName, questions } = req.body;
  if (!airtableBaseId || !airtableTableId || !questions) return res.status(400).json({ error: 'Missing fields' });
  const form = new Form({
    owner: req.user._id,
    title,
    airtableBaseId,
    airtableTableId,
    airtableTableName,
    questions
  });
  await form.save();
  res.json(form);
});

// get user's forms
router.get('/forms', auth, async (req, res) => {
  const forms = await Form.find({ owner: req.user._id });
  res.json(forms);
});

// get a form by id
router.get('/forms/:id', auth, async (req, res) => {
  const form = await Form.findById(req.params.id);
  if (!form) return res.status(404).send('Not found');
  if (String(form.owner) !== String(req.user._id)) return res.status(403).send('Forbidden');
  res.json(form);
});

// submit a form: validate, create airtable record, save response
router.post('/forms/:id/submit', async (req, res) => {
  // This endpoint is public (forms can be filled by anyone), so no auth
  const { answers } = req.body;
  if (!answers) return res.status(400).json({ error: 'Missing answers' });

  const form = await Form.findById(req.params.id);
  if (!form) return res.status(404).json({ error: 'Form not found' });

  // Validate required fields and choices
  for (const q of form.questions) {
    const val = answers[q.questionKey];
    if (q.required) {
      if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) {
        return res.status(400).json({ error: `Missing required: ${q.questionKey}` });
      }
    }
    // TODO: validate selects against allowed choices if you include options in question schema
  }

  // Create Airtable record
  // You need an access token from form owner. Load owner user:
  const User = require('../models/User');
  const owner = await User.findById(form.owner);
  if (!owner || !owner.accessToken) {
    // fallback: still save locally but warn
    const resp = new Response({ formId: form._id, airtableRecordId: null, answers });
    await resp.save();
    return res.json({ saved: true, note: 'No Airtable token for owner — saved locally only', response: resp });
  }

  try {
    // convert answers -> airtable fields object (map question.label or fieldId)
    const airtableFields = {};
    for (const q of form.questions) {
      airtableFields[q.label || q.questionKey] = answers[q.questionKey];
    }

    const airtableRes = await axios.post(
      `https://api.airtable.com/v0/${form.airtableBaseId}/${encodeURIComponent(form.airtableTableName)}`,
      { fields: airtableFields },
      { headers: { Authorization: `Bearer ${owner.accessToken}` } }
    );

    const airtableRecordId = airtableRes.data?.id;

    const resp = new Response({
      formId: form._id,
      airtableRecordId,
      answers
    });
    await resp.save();
    return res.json({ saved: true, airtableRecordId, response: resp });
  } catch (err) {
    console.error('Airtable create failed', err?.response?.data || err);
    // Save locally with error note
    const resp = new Response({ formId: form._id, airtableRecordId: null, answers });
    await resp.save();
    return res.status(500).json({ error: 'Airtable create failed, saved locally', details: err?.response?.data });
  }
});

// list responses
router.get('/forms/:id/responses', auth, async (req, res) => {
  const form = await Form.findById(req.params.id);
  if (!form) return res.status(404).send('Not found');
  if (String(form.owner) !== String(req.user._id)) return res.status(403).send('Forbidden');
  const responses = await Response.find({ formId: form._id }).sort({ createdAt: -1 });
  res.json(responses);
});

module.exports = router;
