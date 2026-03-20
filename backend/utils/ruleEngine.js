const evaluateCondition = (condition, data) => {
  if (condition === 'DEFAULT' || condition === 'default') return true;

  try {
    // Basic sanitization
    let jsCondition = condition
      .replace(/contains\(([^,]+),\s*([^)]+)\)/g, '($1.indexOf($2) !== -1)')
      .replace(/startsWith\(([^,]+),\s*([^)]+)\)/g, '($1.startsWith($2))')
      .replace(/endsWith\(([^,]+),\s*([^)]+)\)/g, '($1.endsWith($2))');

    // Make 'data' available directly in the eval context
    // This allows rules like "data.amount > 100" to work
    const evaluator = new Function('data', `try { return ${jsCondition}; } catch(e) { return false; }`);
    return evaluator(data);
  } catch (err) {
    console.error(`Rule evaluation error: ${err.message} for condition: ${condition}`);
    return false;
  }
};

module.exports = { evaluateCondition };
