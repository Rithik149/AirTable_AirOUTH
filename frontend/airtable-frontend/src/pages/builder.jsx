import React, { useState, useEffect } from 'react';
import { createForm, listForms } from '../api';

function emptyQuestion() {
  return {
    questionKey: `q_${Math.random().toString(36).slice(2,8)}`,
    label: '',
    type: 'short_text',
    required: false,
    conditionalRules: null
  };
}

export default function Builder() {
  const [title, setTitle] = useState('My Form');
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [forms, setForms] = useState([]);
  const [airtableInfo, setAirtableInfo] = useState({
    airtableBaseId: '',
    airtableTableId: '',
    airtableTableName: ''
  });

  useEffect(() => {
    async function loadForms() {
      try {
        const f = await listForms();
        setForms(f || []);
      } catch (e) {}
    }
    loadForms();
  }, []);

  const addQuestion = () => setQuestions(qs => [...qs, emptyQuestion()]);
  const updateQuestion = (idx, patch) => {
    setQuestions(qs => qs.map((q,i) => i===idx ? {...q, ...patch} : q));
  };
  const removeQuestion = (idx) => setQuestions(qs => qs.filter((_,i)=>i!==idx));

  const handleCreate = async () => {
    if (!airtableInfo.airtableBaseId || !airtableInfo.airtableTableId || !airtableInfo.airtableTableName) {
      alert('Fill airtableBaseId, airtableTableId and airtableTableName.');
      return;
    }
    const payload = {
      title,
      airtableBaseId: airtableInfo.airtableBaseId,
      airtableTableId: airtableInfo.airtableTableId,
      airtableTableName: airtableInfo.airtableTableName,
      questions
    };
    try {
      const res = await createForm(payload);
      alert('Form created: ' + res._id);
      setForms(prev => [res, ...prev]);
    } catch (e) {
      console.error(e);
      alert('Create failed. Check console.');
    }
  };

  return (
    <div>
      <h2>Form Builder (minimal)</h2>

      <div style={{ marginBottom: 12 }}>
        <label>Form title: <input value={title} onChange={e=>setTitle(e.target.value)} /></label>
      </div>

      <div style={{ border: '1px solid #ddd', padding: 10, marginBottom: 12 }}>
        <h4>Airtable info (temporary)</h4>
        <div>
          <label>Base Id: <input value={airtableInfo.airtableBaseId} onChange={e=>setAirtableInfo({...airtableInfo, airtableBaseId: e.target.value})} /></label>
        </div>
        <div>
          <label>Table Id: <input value={airtableInfo.airtableTableId} onChange={e=>setAirtableInfo({...airtableInfo, airtableTableId: e.target.value})} /></label>
        </div>
        <div>
          <label>Table Name (exact): <input value={airtableInfo.airtableTableName} onChange={e=>setAirtableInfo({...airtableInfo, airtableTableName: e.target.value})} /></label>
        </div>
      </div>

      <div>
        <h4>Questions</h4>
        {questions.map((q, idx) => (
          <div key={q.questionKey} style={{ padding: 8, border: '1px solid #eee', marginBottom: 8 }}>
            <div>
              <label>Label: <input value={q.label} onChange={e=>updateQuestion(idx, { label: e.target.value })} /></label>
            </div>
            <div>
              <label>Key: <input value={q.questionKey} onChange={e=>updateQuestion(idx, { questionKey: e.target.value })} /></label>
            </div>
            <div>
              <label>Type:
                <select value={q.type} onChange={e=>updateQuestion(idx, { type: e.target.value })}>
                  <option value="short_text">short_text</option>
                  <option value="long_text">long_text</option>
                  <option value="single_select">single_select</option>
                  <option value="multi_select">multi_select</option>
                  <option value="attachment">attachment</option>
                </select>
              </label>
            </div>
            <div>
              <label><input type="checkbox" checked={q.required} onChange={e=>updateQuestion(idx, { required: e.target.checked })} /> Required</label>
            </div>

            <div style={{ marginTop: 8 }}>
              <button onClick={()=>removeQuestion(idx)}>Remove</button>
            </div>
          </div>
        ))}
        <button onClick={addQuestion}>Add question</button>
      </div>

      <div style={{ marginTop: 12 }}>
        <button onClick={handleCreate}>Create Form</button>
      </div>

      <hr style={{ margin: '20px 0' }} />

      <h3>Your Forms</h3>
      <ul>
        {forms.map(f => (
          <li key={f._id}>
            <a href={`/form/${f._id}`}>{f.title || f._id}</a> — {f._id}
          </li>
        ))}
      </ul>
    </div>
  );
}
