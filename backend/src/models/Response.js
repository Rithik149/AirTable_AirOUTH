const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ResponseSchema = new Schema({
  formId: { type: Schema.Types.ObjectId, ref: 'Form' },
  airtableRecordId: String,
  answers: Schema.Types.Mixed,
  status: { type: String, enum: ['active','deletedInAirtable'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Response', ResponseSchema);
