const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const axios = require('axios');
const Form = require('../models/Form');

router.post('/airtable', async (req, res) => {
  // Airtable webhook payload structure may vary — log the body to inspect.
  console.log('webhook payload', JSON.stringify(req.body).slice(0,1000));
  const event = req.body; // adapt to real payload
  // Example simplified handling:
  try {
    // If payload contains record id and base info:
    const recId = event?.record?.id || event?.recordId;
    const baseId = event?.baseId || event?.base?.id;
    const tableId = event?.tableId || event?.table?.id;
    const type = event?.type || event?.eventType; // e.g., 'delete' or 'update'
    if (!recId) return res.status(200).send('no record id');

    const resp = await Response.findOne({ airtableRecordId: recId });
    if (!resp) {
      // we don't have it locally — skip or create a stub
      return res.status(200).send('unknown record');
    }
    if (type === 'delete' || event?.action === 'deleted') {
      resp.status = 'deletedInAirtable';
      await resp.save();
      return res.status(200).send('marked deleted');
    } else {
      // update: fetch latest from Airtable (requires owner's token)
      const form = await Form.findById(resp.formId);
      const owner = await require('../models/User').findById(form.owner);
      if (!owner || !owner.accessToken) return res.status(200).send('no owner token');
      const airtableRes = await axios.get(`https://api.airtable.com/v0/${form.airtableBaseId}/${encodeURIComponent(form.airtableTableName)}/${recId}`, {
        headers: { Authorization: `Bearer ${owner.accessToken}` }
      });
      const fields = airtableRes.data?.fields;
      resp.answers = fields;
      await resp.save();
      return res.status(200).send('updated');
    }
  } catch (e) {
    console.error(e);
    return res.status(500).send('error');
  }
});

module.exports = router;
