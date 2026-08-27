import { API_URL, resolveImageUrl } from "./api";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";

function Orders() {
  const token = localStorage.getItem("token");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setMessage(
          data.message || "Orders load nahi hue."
        );
      }
    } catch (error) {
      console.error(error);
      setMessage("Server error.");
    } finally {
      setLoading(false);
    }
  };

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
          <div>📦</div>
          <h2>Please login to view orders.</h2>

          <Link
            to="/"
            className="primary-btn"
          >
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
            <strong>ReWear</strong>
            <span>Fashion Marketplace</span>
          </div>

        </Link>

        <Link
          to="/"
          className="outline-btn"
        >
          Continue Shopping
        </Link>

      </header>

      <main className="dashboard-page">

        <div className="dashboard-heading">

          <div>
            <span>YOUR PURCHASES</span>

            <h1>My Orders</h1>

            <p>
              Track your ReWear purchases.
            </p>
          </div>

          <span className="count-badge">
            {orders.length} Orders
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
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (

          <div className="empty-box">

            <div>📦</div>

            <h2>No orders yet.</h2>

            <p>
              Your purchases will appear here.
            </p>

            <Link
              to="/"
              className="primary-btn"
            >
              Start Shopping
            </Link>

          </div>

        ) : (

          <div className="orders-list">

            {orders.map((order) => (

              <div
                className="order-card"
                key={order._id}
              >

                <div className="order-top">

                  <div>
                    <span>ORDER ID</span>

                    <strong>
                      #{order._id}
                    </strong>
                  </div>

                  <span
                    className={`order-status ${
                      order.status === "completed"
                        ? "success"
                        : ""
                    }`}
                  >
                    {order.status}
                  </span>

                </div>

                <div className="order-items">

                  {(order.items || []).map(
                    (item) => (

                      <div
                        className="order-product"
                        key={item._id}
                      >

                        <img
                          src={
                            resolveImageUrl(item.product?.image) ||
                            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=500&q=85"
                          }
                          alt={item.title}
                        />

                        <div>

                          <h3>
                            {item.title}
                          </h3>

                          <p>
                            Quantity: {item.quantity}
                          </p>

                          <strong>
                            ₹{item.price}
                          </strong>

                        </div>

                      </div>

                    )
                  )}

                </div>

                <div className="order-bottom">

                  <div>
                    <span>Total</span>
                    <strong>
                      ₹{order.totalAmount}
                    </strong>
                  </div>

                  <div>
                    <span>Payment</span>
                    <strong>
                      {order.paymentMethod || "COD"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong>
                      {order.paymentStatus}
                    </strong>
                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

    </div>
  );
}

export default Orders;