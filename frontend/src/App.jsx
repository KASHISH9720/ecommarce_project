import { API_URL, resolveImageUrl } from "./api";
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";

import "./App.css";

import ListProduct from "./ListProduct";
import MyProducts from "./MyProducts";
import Profile from "./Profile";
import Cart from "./Cart";
import Wishlist from "./Wishlist";
import Orders from "./Orders";
import SwapProduct from "./SwapProduct";


function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();

      if (data.success) {
        setProducts(data.products || []);
      } else {
        setMessage(data.message || "Products load nahi hue");
      }
    } catch (error) {
      console.error(error);
      setMessage("The Backend Server is not responding. Please check the server connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint =
        authMode === "login"
          ? "/api/users/login"
          : "/api/users/register";

      const body =
        authMode === "login"
          ? {
              email: form.email.trim(),
              password: form.password,
            }
          : {
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
            };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Request failed");
        return;
      }

      if (authMode === "register") {
        setMessage("Registration successful.");

        setForm({
          name: "",
          email: "",
          password: "",
        });

        setAuthMode("login");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      setShowAuth(false);

      setForm({
        name: "",
        email: "",
        password: "",
      });

      setMessage(`Welcome ${data.user.name} 👋`);
    } catch (error) {
      console.error(error);
      setMessage("Server error. check the server.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);

    navigate("/");

    setMessage("Logout successful");
  };

  const openLogin = () => {
    setAuthMode("login");
    setShowAuth(true);
    setMessage("");
  };

  const handleSwap = (product) => {
    if (!token) {
      openLogin();
      setMessage("Please login first");
      return;
    }

    navigate(`/swap/${product._id}`);
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">

        <Link to="/" className="brand">
          <div className="brand-icon">♻</div>

          <div>
            <strong>Swap Style</strong>
            <span>Fashion Marketplace</span>
          </div>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>

          {user && (
            <>
              <Link to="/list-product">
                + List Product
              </Link>

              <Link to="/my-products">
                My Products
              </Link>
            </>
          )}

          <Link to="/wishlist">
            ♡ Wishlist
          </Link>

          <Link to="/orders">
            Orders
          </Link>
        </nav>

        <div className="nav-right">

          <Link to="/cart" className="cart-button">
            🛒
            <span>Cart</span>
          </Link>

          {user ? (
            <div className="user-menu">

              <Link to="/profile" className="user-avatar">
                {user.name?.charAt(0).toUpperCase()}
              </Link>

              <div className="user-name">
                Hi, {user.name}
              </div>

              <button
                className="logout-btn"
                onClick={logout}
              >
                Logout
              </button>

            </div>
          ) : (
            <button
              className="login-btn"
              onClick={openLogin}
            >
              Login
            </button>
          )}

        </div>

      </header>

      {/* MESSAGE */}
      {message && (
        <div className="toast">
          <span>{message}</span>

          <button
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {/* HERO */}
      <section className="hero">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <div className="hero-badge">
            ♻ Sustainable Fashion
          </div>

          <h1>
            Fashion that
            <br />
            <span>lives again.</span>
          </h1>

          <p>
            Discover pre-loved fashion, swap your
            wardrobe and give beautiful clothes
            a second life.
          </p>

          <div className="hero-buttons">

            <button
              className="primary-btn"
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  })
              }
            >
              Shop Collection →
            </button>

            {user ? (
              <Link
                to="/list-product"
                className="secondary-btn"
              >
                Sell / Swap Clothes
              </Link>
            ) : (
              <button
                className="secondary-btn"
                onClick={openLogin}
              >
                Join Swap Style
              </button>
            )}

          </div>

        </div>

        <div className="hero-card">

          <span>NEW SEASON</span>

          <strong>
            Sustainable
            <br />
            Style
          </strong>

          <p>
            Better fashion.
            Better planet.
          </p>

        </div>

      </section>

      {/* CATEGORIES */}
      <section className="categories">

        <div className="section-title">
          <span>SHOP BY STYLE</span>
          <h2>Find your look</h2>
        </div>

        <div className="category-grid">

          <button
            onClick={() =>
              document
                .getElementById("products")
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
            className="category-card category-one"
          >
            <div>
              <span>01</span>
              <h3>Jackets</h3>
            </div>
          </button>

          <button
            onClick={() =>
              document
                .getElementById("products")
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
            className="category-card category-two"
          >
            <div>
              <span>02</span>
              <h3>Hoodies</h3>
            </div>
          </button>

          <button
            onClick={() =>
              document
                .getElementById("products")
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
            className="category-card category-three"
          >
            <div>
              <span>03</span>
              <h3>Streetwear</h3>
            </div>
          </button>

          <button
            onClick={() =>
              document
                .getElementById("products")
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
            className="category-card category-four"
          >
            <div>
              <span>04</span>
              <h3>Everyday</h3>
            </div>
          </button>

        </div>

      </section>

      {/* PRODUCTS */}
      <section
        className="products-section"
        id="products"
      >

        <div className="section-heading">

          <div>
            <span>CURATED FOR YOU</span>
            <h2>Latest arrivals</h2>
            <p>
              Discover unique pieces from our community.
            </p>
          </div>

          <button
            className="outline-btn"
            onClick={loadProducts}
          >
            ↻ Refresh
          </button>

        </div>

        {loading ? (
          <div className="loading-box">
            <div className="loader"></div>
            <p>Finding beautiful clothes...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-box">
            <div>👕</div>
            <h3>No products yet</h3>
            <p>
              Be the first person to list a product.
            </p>

            {user && (
              <Link
                to="/list-product"
                className="primary-btn small"
              >
                List Product
              </Link>
            )}
          </div>
        ) : (
          <div className="product-grid">

            {products.map((product) => (

              <article
                className="product-card"
                key={product._id}
              >

                <div className="product-image-wrap">

                  {product.image ? (
                    <img
                      src={resolveImageUrl(product.image)}
                      alt={product.title}
                      className="product-image"
                    />
                  ) : (
                    <img
                      src={
                        product.category
                          ?.toLowerCase()
                          .includes("hoodie")
                          ? "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85"
                          : "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85"
                      }
                      alt={product.title}
                      className="product-image"
                    />
                  )}

                  <button
                    className="heart-btn"
                    onClick={() =>
                      navigate("/wishlist")
                    }
                  >
                    ♡
                  </button>

                  <span className="condition-badge">
                    {product.condition}
                  </span>

                </div>

                <div className="product-info">

                  <div className="product-category">
                    {product.category}
                  </div>

                  <h3>{product.title}</h3>

                  <p className="product-description">
                    {product.description}
                  </p>

                  <div className="product-details">

                    <span>
                      Size <strong>{product.size}</strong>
                    </span>

                    <span>
                      ★ {product.rating || 0}
                    </span>

                  </div>

                  <div className="product-footer">

                    <strong>
                      ₹{product.price}
                    </strong>

                    <button
                      className="swap-btn"
                      onClick={() =>
                        handleSwap(product)
                      }
                    >
                      🔄 Swap
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>
        )}

      </section>

      {/* SUSTAINABILITY */}
      <section className="sustainability">

        <div className="sustainability-image"></div>

        <div className="sustainability-content">

          <span>WHY Swap Style?</span>

          <h2>
            Style should never
            <br />
            cost the earth.
          </h2>

          <p>
            Swap Style makes it easy to discover,
            exchange and reuse fashion. Every
            item you give a second life helps
            reduce waste and keeps clothes
            in circulation for longer.
          </p>

          <div className="stats">

            <div>
              <strong>100%</strong>
              <span>Community driven</span>
            </div>

            <div>
              <strong>♻</strong>
              <span>Sustainable fashion</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Clothes get new lives</span>
            </div>

          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-brand">
          <h2>Swap Style </h2>
          <p>
            Give clothes a second life.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/orders">Orders</Link>
        </div>

        <div>
          <h4>Account</h4>
          <Link to="/profile">Profile</Link>
          <Link to="/my-products">My Products</Link>
          <Link to="/cart">Cart</Link>
        </div>

        <div>
          <h4>Sell & Swap</h4>
          <Link to="/list-product">
            List a Product
          </Link>
          <p>Make fashion circular.</p>
        </div>

      </footer>

      <div className="footer-bottom">
        © 2026 Swap Style — Clothing Swap Marketplace
      </div>

      {/* AUTH MODAL */}
      {showAuth && (

        <div className="modal-overlay">

          <div className="auth-card">

            <button
              className="modal-close"
              onClick={() =>
                setShowAuth(false)
              }
            >
              ×
            </button>

            <div className="auth-image"></div>

            <div className="auth-content">

              <div className="auth-tabs">

                <button
                  className={
                    authMode === "login"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setAuthMode("login");
                    setMessage("");
                  }}
                >
                  Login
                </button>

                <button
                  className={
                    authMode === "register"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setAuthMode("register");
                    setMessage("");
                  }}
                >
                  Register
                </button>

              </div>

              <h2>
                {authMode === "login"
                  ? "Welcome back"
                  : "Join ReWear"}
              </h2>

              <p>
                {authMode === "login"
                  ? "Continue your sustainable fashion journey."
                  : "Create your account and start swapping."}
              </p>

              <form onSubmit={handleAuth}>

                {authMode === "register" && (
                  <input
                    type="text"
                    name="name"
                    placeholder="Full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                )}

                <input
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="submit"
                  className="auth-submit"
                >
                  {authMode === "login"
                    ? "Login →"
                    : "Create Account →"}
                </button>

              </form>

              {message && (
                <div className="auth-message">
                  {message}
                </div>
              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/list-product"
          element={<ListProduct />}
        />

        <Route
          path="/my-products"
          element={<MyProducts />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/wishlist"
          element={<Wishlist />}
        />

        <Route
          path="/orders"
          element={<Orders />}
        />

        <Route
          path="/swap/:id"
          element={<SwapProduct />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;