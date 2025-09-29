#!/usr/bin/env python3

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

@app.route('/receive', methods=['GET', 'POST', 'PUT', 'OPTIONS'])
def receive():
    if request.method == 'OPTIONS':
        return '', 200

    timestamp = datetime.now().isoformat()
    print('\n' + '='*40)
    print(f'[{timestamp}] Received URL')
    print(f'Method: {request.method}')

    if request.method == 'GET':
        data = request.args.to_dict()
        print('Query Parameters:')
        for key, value in data.items():
            print(f'  {key}: {value}')
    else:
        data = request.get_json()
        print('Body:')
        if data:
            for key, value in data.items():
                print(f'  {key}: {value}')

    print('='*40 + '\n')

    return jsonify({
        'success': True,
        'received': data,
        'timestamp': timestamp
    })

if __name__ == '__main__':
    port = 3000
    print(f'Test server running on http://localhost:{port}/receive')
    print('Ready to receive URLs from SendIt extension')
    print('Press Ctrl+C to stop\n')
    app.run(port=port, debug=False)