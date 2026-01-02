import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, X, Plus, Minus, Trash2, CheckCircle2, XCircle, CreditCard } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('Frontend using API_URL:', API_URL);

// Mock Data
const products = [
  { id: '1', name: 'Premium Wireless Headphones', price: 299.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60' },
  { id: '2', name: 'Minimalist Smart Watch', price: 199.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60' },
  { id: '3', name: 'Pro Gaming Mouse', price: 89.99, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=60' },
  { id: '4', name: 'Mechanical Keyboard', price: 149.99, image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&auto=format&fit=crop&q=60' },
  { id: '5', name: 'Ultra-Wide Monitor', price: 449.99, image: 'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?w=800&auto=format&fit=crop&q=60' },
  { id: '6', name: 'Noise Cancelling Earbuds', price: 129.99, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=60' },
];

const App = () => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [email, setEmail] = useState('');

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!email) {
      alert('Please enter your email address first!');
      return;
    }
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/checkout/create-session`, {
        items: cart,
        email: email
      });
      
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error('No checkout URL received from server');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const message = error.response?.data?.error || error.message;
      alert(`Checkout failed: ${message}`);
    }
  };

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="container nav-content">
            <Link to="/" className="logo">MAGNET STORE</Link>
            <div className="cart-icon-container" onClick={() => setIsCartOpen(true)}>
              <ShoppingCart size={24} />
              {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
            </div>
          </div>
        </nav>

        <main className="container">
          <Routes>
            <Route path="/" element={<Home products={products} addToCart={addToCart} />} />
            <Route path="/success" element={<Success />} />
            <Route path="/cancel" element={<Cancel />} />
          </Routes>
        </main>

        {/* Cart Drawer Overlay */}
        {isCartOpen && <div className="cart-overlay" onClick={() => setIsCartOpen(false)} />}
        
        {/* Cart Drawer */}
        <div className={`cart-modal ${isCartOpen ? 'open' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <h2>Your Cart</h2>
            <X cursor="pointer" onClick={() => setIsCartOpen(false)} />
          </div>

          <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 350px)' }}>
            {cart.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Empty cart</p>
            ) : (
              cart.map(item => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ color: 'var(--accent)' }}>${item.price}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                      <Minus size={16} style={{ cursor: 'pointer' }} onClick={() => updateQuantity(item.id, -1)} />
                      <span>{item.quantity}</span>
                      <Plus size={16} style={{ cursor: 'pointer' }} onClick={() => updateQuantity(item.id, 1)} />
                      <Trash2 size={16} style={{ cursor: 'pointer' }} color="var(--danger)" onClick={() => removeFromCart(item.id)} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-summary">
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="name@example.com" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="cart-total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button className="btn" onClick={handleCheckout}>
                Proceed to Checkout <CreditCard size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </Router>
  );
};

const Home = ({ products, addToCart }) => (
  <div className="animate-fade">
    <header style={{ padding: '4rem 0', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Premium Tech Gear</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
        Discover our curated collection of high-end accessories designed for modern creators.
      </p>
    </header>
    <div className="product-grid">
      {products.map(product => (
        <div key={product.id} className="product-card">
          <img src={product.image} alt={product.name} className="product-image" />
          <div className="product-info">
            <h3 className="product-name">{product.name}</h3>
            <p className="product-price">${product.price}</p>
            <button className="btn" onClick={() => addToCart(product)}>
              Add to Cart <Plus size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Success = () => {
  const [status, setStatus] = useState('verifying');
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');

    if (sessionId) {
      axios.get(`${API_URL}/checkout/verify/${sessionId}`)
        .then(res => setStatus(res.data.status))
        .catch(() => setStatus('failed'));
    }
  }, []);

  return (
    <div className="status-container animate-fade">
      {status === 'verifying' && <h2>Verifying Payment...</h2>}
      {status === 'success' && (
        <>
          <CheckCircle2 size={80} color="var(--accent)" className="status-icon" />
          <h1 className="success-text">Payment Successful!</h1>
          <p style={{ margin: '1rem 0 2rem', color: 'var(--text-muted)' }}>Thank you for your purchase. Your order has been placed.</p>
          <button className="btn btn-secondary" style={{ width: 'auto', padding: '0.75rem 2rem' }} onClick={() => navigate('/')}>
            Back to Shop
          </button>
        </>
      )}
      {status === 'failed' && (
        <>
          <XCircle size={80} color="var(--danger)" className="status-icon" />
          <h1 className="error-text">Payment Verification Failed</h1>
          <p style={{ margin: '1rem 0 2rem', color: 'var(--text-muted)' }}>Something went wrong. Please contact support.</p>
          <button className="btn btn-secondary" style={{ width: 'auto', padding: '0.75rem 2rem' }} onClick={() => navigate('/')}>
            Back to Shop
          </button>
        </>
      )}
    </div>
  );
};

const Cancel = () => {
  const navigate = useNavigate();
  return (
    <div className="status-container animate-fade">
      <XCircle size={80} color="var(--danger)" className="status-icon" />
      <h1 className="error-text">Payment Cancelled</h1>
      <p style={{ margin: '1rem 0 2rem', color: 'var(--text-muted)' }}>You have cancelled the checkout process. No charges were made.</p>
      <button className="btn btn-secondary" style={{ width: 'auto', padding: '0.75rem 2rem' }} onClick={() => navigate('/')}>
        Return to Store
      </button>
    </div>
  );
};

export default App;
