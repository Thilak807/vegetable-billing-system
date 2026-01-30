from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from functools import wraps
import json
import os
from datetime import datetime
from config import SECRET_KEY

app = Flask(__name__)
app.secret_key = SECRET_KEY

# Staff credentials
STAFF_CREDENTIALS = {
    "staff1": "1234",
    "staff2": "5678",
    "staff3": "9012"
}

# Load products
def load_products():
    with open('data/products.json', 'r') as f:
        return json.load(f)

# Login required decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'staff_name' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

# Routes
@app.route('/')
def index():
    if 'staff_name' in session:
        return redirect(url_for('billing'))
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json()
        staff_name = data.get('staff_name')
        pin = data.get('pin')
        
        if staff_name in STAFF_CREDENTIALS and STAFF_CREDENTIALS[staff_name] == pin:
            session['staff_name'] = staff_name
            return jsonify({'success': True})
        else:
            return jsonify({'success': False, 'message': 'Invalid staff name or PIN'}), 401
    
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

@app.route('/billing')
@login_required
def billing():
    return render_template('billing.html', staff_name=session['staff_name'])

@app.route('/api/products')
@login_required
def get_products():
    products = load_products()
    return jsonify(products)

@app.route('/payment')
@login_required
def payment_page():
    return render_template('payment.html')

@app.route('/payment', methods=['POST'])
@login_required
def process_payment():
    data = request.get_json()
    cart = data.get('cart', [])
    payment_method = data.get('payment_method')
    
    # Calculate total
    total = sum(item['price'] * item['quantity'] for item in cart)
    
    # Create bill record
    bill_data = {
        'timestamp': datetime.now().isoformat(),
        'staff': session['staff_name'],
        'items': cart,
        'total': total,
        'payment_method': payment_method
    }
    
    # Save bill to file
    bills_dir = 'data/bills'
    os.makedirs(bills_dir, exist_ok=True)
    bill_id = datetime.now().strftime('%Y%m%d_%H%M%S')
    with open(f'{bills_dir}/bill_{bill_id}.json', 'w') as f:
        json.dump(bill_data, f, indent=2)
    
    return jsonify({
        'success': True,
        'bill_id': bill_id,
        'total': total,
        'payment_method': payment_method,
        'items': cart
    })

@app.route('/receipt/<bill_id>')
@login_required
def receipt(bill_id):
    try:
        with open(f'data/bills/bill_{bill_id}.json', 'r') as f:
            bill_data = json.load(f)
        return render_template('receipt.html', bill=bill_data, bill_id=bill_id)
    except FileNotFoundError:
        return redirect(url_for('billing'))

@app.route('/dashboard')
@login_required
def dashboard():
    return render_template('dashboard.html', staff_name=session['staff_name'])

if __name__ == '__main__':
    app.run(debug=True)