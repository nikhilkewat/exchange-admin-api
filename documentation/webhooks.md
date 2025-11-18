# Webhooks

This document describes the webhook endpoints available in the system.

## Fireblocks Webhook

**Endpoint**: `POST /webhooks/fireblocks`

This is a temporary webhook endpoint for receiving notifications from Fireblocks.

### Request

The webhook accepts any JSON payload from Fireblocks.

**Headers**:
- Content-Type: application/json
- Any other headers sent by Fireblocks

**Body**:
Any JSON payload sent by Fireblocks.

### Response

```json
{
  "status": "received"
}
```

### Implementation Details

The webhook currently just logs the received data to the console. In a production environment, this would be expanded to:

1. Verify the webhook signature for security
2. Parse the event type from the payload
3. Process the event based on its type
4. Update database records as needed
5. Send notifications if required

### Testing

To test the webhook, you can send a POST request to the endpoint with any JSON payload:

```bash
curl -X POST http://localhost:8000/webhooks/fireblocks \
  -H "Content-Type: application/json" \
  -d '{"type":"TRANSACTION_CREATED","data":{"id":"123"}}'
```

The payload will be logged to the console.