/**
 * Cart Management System
 * Handles adding, removing, and updating cart items
 */

let cart = [];

// Initialize cart from sessionStorage on page load
function initializeCart() {
    const savedCart = sessionStorage.getItem('cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (e) {
            console.error('Error parsing saved cart:', e);
            cart = [];
        }
    }
}

// Save cart to sessionStorage
function saveCart() {
    sessionStorage.setItem('cart', JSON.stringify(cart));
}

// Add item to cart
function addItemToCart(item) {
    // Check if item already exists in cart
    const existingItem = cart.find(i => i.id === item.id);
    
    if (existingItem) {
        // If item exists, add to quantity
        existingItem.quantity += item.quantity;
    } else {
        // Otherwise, add new item
        cart.push(item);
    }
    
    saveCart();
    updateCartDisplay();
    showNotification(`${item.name} added to cart!`);
}

// Remove item from cart
function removeItemFromCart(productId) {
    const index = cart.findIndex(item => item.id === productId);
    if (index > -1) {
        const itemName = cart[index].name;
        cart.splice(index, 1);
        saveCart();
        updateCartDisplay();
        showNotification(`${itemName} removed from cart!`);
    }
}

// Update item quantity
function updateItemQuantity(productId, newQuantity) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        if (newQuantity <= 0) {
            removeItemFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart();
            updateCartDisplay();
        }
    }
}

// Clear cart
function clearCart() {
    cart = [];
    saveCart();
    updateCartDisplay();
    showNotification('Cart cleared!');
}

// Get cart
function getCart() {
    return [...cart];
}

// Calculate totals
function calculateCartTotals() {
    let subtotal = 0;
    let itemCount = 0;
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        itemCount += 1;
    });
    
    const tax = 0; // 0% tax for now
    const total = subtotal + tax;
    
    return {
        subtotal: subtotal,
        tax: tax,
        total: total,
        itemCount: itemCount
    };
}

// Update cart display
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const proceedBtn = document.getElementById('proceedBtn');
    
    if (!cartItemsContainer) return;
    
    // Clear container
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Cart is empty</p>';
        if (proceedBtn) proceedBtn.disabled = true;
        updateCartSummary();
        return;
    }
    
    if (proceedBtn) proceedBtn.disabled = false;
    
    // Add cart items
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22%3E%3Crect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2220%22 text-anchor=%22middle%22 dy=%22.3em%22%3E🥕%3C/text%3E%3C/svg%3E'">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>₹${item.price} × ${item.quantity} ${item.unit}</p>
                </div>
            </div>
            <span class="cart-item-price">₹${itemTotal.toFixed(2)}</span>
            <button class="cart-item-remove" onclick="removeItemFromCart(${item.id})">Remove</button>
        `;
        
        cartItemsContainer.appendChild(cartItem);
    });
    
    updateCartSummary();
}

// Update cart summary
function updateCartSummary() {
    const totals = calculateCartTotals();
    
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (subtotalEl) subtotalEl.textContent = '₹' + totals.subtotal.toFixed(2);
    if (taxEl) taxEl.textContent = '₹' + totals.tax.toFixed(2);
    if (totalEl) totalEl.textContent = '₹' + totals.total.toFixed(2);
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background-color: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 10000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeCart();
    updateCartDisplay();
});