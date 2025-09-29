# SendIt - Chrome Extension

A Chrome extension that sends the current page URL to a configurable HTTP endpoint.

## Features

- **Multiple Triggers:**
  - Keyboard shortcut (Ctrl+Shift+S / Cmd+Shift+S)
  - Extension icon click
  - Right-click context menu

- **Configurable Endpoint:**
  - Support for POST, GET, and PUT methods
  - JSON body for POST/PUT
  - URL-encoded parameters for GET

- **User Interface:**
  - Popup with quick send button
  - Settings page for configuration
  - History tracking with success/failure indicators
  - Real-time notifications

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select the `sendit` directory

## Configuration

1. Click the extension icon and select "Settings"
2. Configure your endpoint URL
3. Choose HTTP method (POST, GET, or PUT)
4. Toggle notifications on/off
5. Test the connection

## Data Format

### POST/PUT (JSON):
```json
{
  "url": "https://example.com/page",
  "title": "Page Title",
  "domain": "example.com",
  "baseDomain": "example.com",
  "timestamp": "2024-01-27T10:30:00Z"
}
```

### GET (Query Parameters):
```
?url=https%3A%2F%2Fexample.com%2Fpage
&title=Page%20Title
&domain=example.com
&baseDomain=example.com
&timestamp=2024-01-27T10%3A30%3A00Z
```

## Testing

### Test Server (Node.js)

Create a simple test server to receive URLs:

```javascript
const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handle all methods
app.all('/receive', (req, res) => {
  console.log('Method:', req.method);
  console.log('Query:', req.query);
  console.log('Body:', req.body);
  res.json({ success: true });
});

app.listen(3000, () => {
  console.log('Test server running on http://localhost:3000/receive');
});
```

Run with: `node test-server.js`

### Test Server (Python)

```python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/receive', methods=['GET', 'POST', 'PUT'])
def receive():
    print(f"Method: {request.method}")
    if request.method == 'GET':
        print(f"Query: {request.args.to_dict()}")
    else:
        print(f"Body: {request.get_json()}")
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(port=3000, debug=True)
```

Run with: `python test-server.py`

## Keyboard Shortcut

Default: **Ctrl+Shift+S** (Windows/Linux) or **Cmd+Shift+S** (Mac)

To change the shortcut:
1. Go to `chrome://extensions/shortcuts`
2. Find "SendIt - URL Sender"
3. Click the input field and press your desired key combination

## Icons Note

The current icons are placeholder blue squares with arrow symbols. You can replace them with custom icons by:
1. Creating PNG images of sizes 16x16, 48x48, and 128x128
2. Placing them in the `icons/` directory
3. Naming them `icon16.png`, `icon48.png`, and `icon128.png`

## Permissions

The extension requires:
- `activeTab` - Access current tab URL and title
- `storage` - Save settings and history
- `contextMenus` - Add right-click menu option
- `notifications` - Show success/error notifications

## Troubleshooting

- **Connection Failed:** Check that your endpoint is running and accessible
- **No notifications:** Ensure notifications are enabled in settings
- **Keyboard shortcut not working:** Check for conflicts at `chrome://extensions/shortcuts`