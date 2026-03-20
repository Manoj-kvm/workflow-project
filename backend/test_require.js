try {
  const app = require('./server');
  console.log('Server module loaded successfully');
} catch (err) {
  console.error('FAILED TO LOAD SERVER:');
  console.error(err);
}
