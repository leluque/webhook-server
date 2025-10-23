# Webhook Server

A simple webhook server that cycles through HTTP status codes and logs all incoming requests. Useful for testing retry logic by simulating errors and monitoring how your applications handle different HTTP status codes. 

## Installation

```bash
yarn install
```

## Usage

Run the server with one or more HTTP status codes:

```bash
yarn start <code1> [code2] [code3] ...
```

### Examples

**Cycle through multiple status codes:**
```bash
yarn start 500 404 200
```
- 1st request → returns 500
- 2nd request → returns 404
- 3rd request → returns 200
- 4th request → returns 500 (cycles back)
- etc.

**Always return the same status code:**
```bash
yarn start 200
```

**Simulate various error conditions:**
```bash
yarn start 500 503 429 404
```

## Features

- Responds to **any HTTP method** (GET, POST, PUT, DELETE, PATCH, etc.)
- Works with **any path**
- **Logs detailed information** about each request:
  - Timestamp
  - HTTP method
  - URL and path
  - Query parameters
  - Headers
  - Request body
  - Response status code
- **Cycles through status codes** automatically
- Returns JSON response with metadata

## Configuration

By default, the server runs on port 5005. You can change this using the `PORT` environment variable:

```bash
PORT=8080 yarn start 200 404
```

## Exposing Your Endpoint with Localtunnel

To test your webhook with external services (like GitHub, Stripe, etc.), you need to expose your local server to the internet. [Localtunnel](https://localtunnel.github.io/www/) provides a public URL that tunnels to your local server.

### Installation

Install localtunnel globally:

```bash
npm install -g localtunnel
```

Or use it directly with `npx` (no installation needed):

```bash
npx localtunnel --port 5005
```

### Usage

1. **Start your webhook server** in one terminal:
   ```bash
   yarn start 500 404 200
   ```

2. **In another terminal, start localtunnel**:
   ```bash
   lt --port 5005
   ```

   You'll see output like:
   ```
   your url is: https://brave-sheep-42.loca.lt
   ```

3. **Open the URL in a browser and inform the required password**

4. **Use the public URL** for your webhooks:
   ```bash
   # Instead of http://localhost:5005
   # Use the localtunnel URL:
   curl -X POST https://brave-sheep-42.loca.lt \
     -H "Content-Type: application/json" \
     -d '{"event": "test"}'
   ```

## Example Request/Response

**Request:**
```bash
curl -X POST http://localhost:5005/webhook \
  -H "Content-Type: application/json" \
  -d '{"event": "test", "data": "hello"}'
```

**Server logs:**
```
================================================================================
[2025-10-23T10:30:45.123Z] Request #1
================================================================================
Method: POST
URL: /webhook
Path: /webhook
Query: {}
Headers: {
  "content-type": "application/json",
  "user-agent": "curl/7.88.1",
  ...
}
Body: {
  "event": "test",
  "data": "hello"
}
Response Status: 500
================================================================================
```

**Response:**
```json
{
  "status": 500,
  "message": "Webhook response with status 500",
  "requestNumber": 1,
  "timestamp": "2025-10-23T10:30:45.123Z"
}
```

## License

MIT

