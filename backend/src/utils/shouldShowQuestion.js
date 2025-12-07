function evalCondition(cond, answers) {
  const val = answers?.[cond.questionKey];
  const op = cond.operator;
  const target = cond.value;
  if (val === undefined || val === null) return false;
  if (op === 'equals') return val === target;
  if (op === 'notEquals') return val !== target;
  if (op === 'contains') {
    if (Array.isArray(val)) return val.includes(target);
    if (typeof val === 'string') return val.includes(String(target));
    return false;
  }
  return false;
}

function shouldShowQuestion(rules, answersSoFar) {
  if (!rules) return true;
  const { logic = 'AND', conditions = [] } = rules;
  if (!conditions || conditions.length === 0) return true;
  const results = conditions.map(c => {
    try { return evalCondition(c, answersSoFar); }
    catch (e) { return false; }
  });
  if (logic === 'AND') return results.every(Boolean);
  return results.some(Boolean);
}

module.exports = shouldShowQuestion;
