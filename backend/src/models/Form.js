const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ConditionSchema = new Schema({
  questionKey: String,
  operator: { type: String, enum: ['equals','notEquals','contains'] },
  value: Schema.Types.Mixed
}, { _id: false });

const ConditionalRulesSchema = new Schema({
  logic: { type: String, enum: ['AND','OR'], default: 'AND' },
  conditions: [ConditionSchema]
}, { _id: false });

const QuestionSchema = new Schema({
  questionKey: String,
  airtableFieldId: String,
  label: String,
  type: { type: String, enum: ['short_text','long_text','single_select','multi_select','attachment'] },
  required: { type: Boolean, default: false },
  conditionalRules: { type: ConditionalRulesSchema, default: null }
}, { _id: false });

const FormSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User' },
  title: String,
  airtableBaseId: String,
  airtableTableId: String,
  airtableTableName: String,
  questions: [QuestionSchema]
}, { timestamps: true });

module.exports = mongoose.model('Form', FormSchema);
