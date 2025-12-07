import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getForm, submitForm } from '../api';
import { shouldShowQuestion } from '../utils/shouldShowQuestion';

export default function FormViewer() {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const f = await getForm(formId);
        setForm(f);
      } catch (e) {
        console.error(e);
        setMsg('Failed to load form');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [formId]);

  const handleChange = (key, value) => {
    setAnswers(a => ({ ...a, [key]: value }));
  };

  const handleSubmit = async () => {
    try {
      const res = await submitForm(formId, answers);
      setMsg('Submitted. ' + (res.airtableRecordId ? `Airtable id: ${res.airtableRecordId}` : 'Saved locally.'));
    } catch (e) {
      console.error(e);
      setMsg('Submit failed');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!form) return <div>No form found</div>;

  return (
    <div>
      <h2>{form.title || 'Form'}</h2>
      <div>
        {form.questions.map((q) => {
          const visible = shouldShowQuestion(q.conditionalRules, answers);
          if (!visible) return null;

          const val = answers[q.questionKey] ?? '';

          if (q.type === 'short_text') {
            return (
              <div key={q.questionKey} style={{ marginBottom: 10 }}>
                <label>{q.label || q.questionKey}{q.required ? ' *' : ''}</label><br/>
                <input value={val} onChange={e=>handleChange(q.questionKey, e.target.value)} />
              </div>
            );
          }

          if (q.type === 'long_text') {
            return (
              <div key={q.questionKey} style={{ marginBottom: 10 }}>
                <label>{q.label || q.questionKey}{q.required ? ' *' : ''}</label><br/>
                <textarea value={val} onChange={e=>handleChange(q.questionKey, e.target.value)} />
              </div>
            );
          }

          if (q.type === 'single_select') {
            return (
              <div key={q.questionKey} style={{ marginBottom: 10 }}>
                <label>{q.label || q.questionKey}{q.required ? ' *' : ''}</label><br/>
                <input placeholder="single_select value" value={val} onChange={e=>handleChange(q.questionKey, e.target.value)} />
              </div>
            );
          }

          if (q.type === 'multi_select') {
            return (
              <div key={q.questionKey} style={{ marginBottom: 10 }}>
                <label>{q.label || q.questionKey}{q.required ? ' *' : ''}</label><br/>
                <input placeholder="comma separated values" value={val} onChange={e=>handleChange(q.questionKey, e.target.value.split(',').map(s=>s.trim()))} />
                <div style={{ fontSize: 12, color: '#666' }}>Enter comma separated values, e.g. "apple, banana"</div>
              </div>
            );
          }

          if (q.type === 'attachment') {
            return (
              <div key={q.questionKey} style={{ marginBottom: 10 }}>
                <label>{q.label || q.questionKey}{q.required ? ' *' : ''}</label><br/>
                <input type="file" onChange={e=>handleChange(q.questionKey, e.target.files[0])} />
                <div style={{ fontSize: 12, color: '#666' }}>Attachments will be sent to the backend (not implemented upload here).</div>
              </div>
            );
          }

          return null;
        })}
      </div>

      <div style={{ marginTop: 20 }}>
        <button onClick={handleSubmit}>Submit</button>
      </div>

      {msg && <div style={{ marginTop: 12 }}>{msg}</div>}
    </div>
  );
}
