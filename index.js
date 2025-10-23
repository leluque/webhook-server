const express = require('express');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Get status codes from command line arguments
const statusCodes = process.argv.slice(2).map(code => {
  const parsed = Number.parseInt(code, 10);
  if (Number.isNaN(parsed) || parsed < 100 || parsed > 599) {
    console.error(`Invalid HTTP status code: ${code}`);
    process.exit(1);
  }
  return parsed;
});

// Validate that at least one status code was provided
if (statusCodes.length === 0) {
  console.error('Error: Please provide at least one HTTP status code');
  console.error('Usage: yarn start <code1> [code2] [code3] ...');
  console.error('Example: yarn start 500 404 200');
  process.exit(1);
}

console.log(`Webhook server starting with status codes: [${statusCodes.join(', ')}]`);

// Counter to track which status code to use
let requestCounter = 0;

// Middleware to log all requests
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const currentStatusCode = statusCodes[requestCounter % statusCodes.length];
  
  console.log('\n' + '='.repeat(80));
  console.log(`[${timestamp}] Request #${requestCounter + 1}`);
  console.log('='.repeat(80));
  console.log(`Method: ${req.method}`);
  console.log(`URL: ${req.url}`);
  console.log(`Path: ${req.path}`);
  console.log(`Query:`, req.query);
  console.log(`Headers:`, JSON.stringify(req.headers, null, 2));
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`Body:`, JSON.stringify(req.body, null, 2));
  } else {
    console.log(`Body: (empty)`);
  }
  
  console.log(`Response Status: ${currentStatusCode}`);
  console.log('='.repeat(80));
  
  // Store the status code to use for this request
  req.webhookStatusCode = currentStatusCode;
  requestCounter++;
  
  next();
});

// Catch-all route for any method and any path
app.all('*', (req, res) => {
  const statusCode = req.webhookStatusCode;
  
  res.status(statusCode).json({
    status: statusCode,
    message: `Webhook response with status ${statusCode}`,
    requestNumber: requestCounter,
    timestamp: new Date().toISOString()
  });
});

// Start the server
const PORT = process.env.PORT || 5005;
app.listen(PORT, () => {
  console.log(`\nWebhook server listening on port ${PORT}`);
  console.log(`Status code sequence: [${statusCodes.join(', ')}]`);
  console.log(`\nReady to receive requests!\n`);
});

