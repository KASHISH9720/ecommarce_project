import { API_URL, resolveImageUrl } from "./api";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";

function Cart() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [cart, setCart] = useState({
    items: [],
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/cart`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setCart(data.cart || { items: [] });
      } else {
        setMessage(data.message || "Cart load failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Server error.");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/cart/remove`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
      } else {
        setMessage(data.message || "Remove failed");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const total = (cart.items || []).reduce(
    (sum, item) =>
      sum +
      Number(item.product?.price || 0) *
        Number(item.quantity || 1),
    0
  );

  if (!token) {
    return (
      <div className="page">
        <header className="simple-header">
          <Link to="/" className="brand">
            <div className="brand-icon">♻</div>
            <div>
              <strong>Swap Style</strong>
              <span>Fashion Marketplace</span>
            </div>
          </Link>
        </header>

        <div className="empty-box">
          <div>🛒</div>
          <h2>Please login to view your cart.</h2>
          <Link to="/" className="primary-btn">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">

      <header className="simple-header">

        <Link to="/" className="brand">
          <div className="brand-icon">♻</div>

          <div>
            <strong>Swap Style</strong>
            <span>Fashion Marketplace</span>
          </div>
        </Link>

        <Link to="/" className="outline-btn">
          Continue Shopping
        </Link>

      </header>

      <main className="cart-page">

        <div className="dashboard-heading">

          <div>
            <span>YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
          </div>

          <span className="count-badge">
            {cart.items?.length || 0} Items
          </span>

        </div>

        {message && (
          <div className="form-message">
            {message}
          </div>
        )}

        {loading ? (
          <div className="loading-box">
            <div className="loader"></div>
            <p>Loading cart...</p>
          </div>
        ) : !cart.items?.length ? (

          <div className="empty-box">
            <div>🛍️</div>
            <h2>Your cart is empty.</h2>
            <p>
              Discover something beautiful for
              your wardrobe.
            </p>
            <Link
              to="/"
              className="primary-btn"
            >
              Start Shopping
            </Link>
          </div>

        ) : (

          <div className="cart-layout">

            <div className="cart-items">

              {cart.items.map((item) => {

                const product = item.product;

                return (
                  <div
                    className="cart-item"
                    key={item._id}
                  >

                    <div className="cart-item-image">

                      <img
                        src={
                          resolveImageUrl(product?.image) ||
                          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=85"
                        }
                        alt={product?.title}
                      />

                    </div>

                    <div className="cart-item-info">

                      <span>
                        {product?.category}
                      </span>

                      <h3>
                        {product?.title}
                      </h3>

                      <p>
                        Size: {product?.size}
                      </p>

                      <strong>
                        ₹{product?.price}
                      </strong>

                    </div>

                    <div className="cart-item-actions">

                      <span>
                        Qty: {item.quantity}
                      </span>

                      <button
                        className="delete-product-btn"
                        onClick={() =>
                          removeItem(
                            product?._id
                          )
                        }
                      >
                        Remove
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>

            <aside className="cart-summary">

              <span>ORDER SUMMARY</span>

              <h2>Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{total}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <strong>Free</strong>
              </div>

              <div className="summary-line"></div>

              <div className="summary-row total">
                <span>Total</span>
                <strong>₹{total}</strong>
              </div>

              <button
                className="form-submit"
                onClick={() =>
                  navigate("/checkout")
                }
              >
                Proceed to Checkout →
              </button>

              <Link
                to="/"
                className="continue-shopping"
              >
                ← Continue Shopping
              </Link>

            </aside>

          </div>

        )}

      </main>

    </div>
  );
}

export default Cart;