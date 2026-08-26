import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";

const API_URL = "http://localhost:5000";

function ListProduct() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    size: "",
    condition: "",
    price: "",
    image: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const submitProduct = async (e) => {
    e.preventDefault();

    if (!token) {
      setMessage("Please login first.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message || "Product create nahi hua."
        );
        return;
      }

      setMessage("Product successfully listed 🎉");

      setForm({
        title: "",
        description: "",
        category: "",
        size: "",
        condition: "",
        price: "",
        image: "",
      });

      setTimeout(() => {
        navigate("/my-products");
      }, 1000);

    } catch (error) {
      console.error(error);
      setMessage("Server error.");
    } finally {
      setLoading(false);
    }
  };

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

        <Link
          to="/my-products"
          className="outline-btn"
        >
          My Products
        </Link>

      </header>

      <main className="form-page">

        <div className="form-intro">

          <span>SELL / SWAP</span>

          <h1>
            Give your clothes
            <br />
            a new home.
          </h1>

          <p>
            List your pre-loved fashion pieces
            and connect with people who love
            sustainable style.
          </p>

          <div className="form-image"></div>

        </div>

        <div className="product-form-card">

          <h2>List a Product</h2>

          <p className="form-subtitle">
            Add details about the item you want
            to sell or swap.
          </p>

          {message && (
            <div className="form-message">
              {message}
            </div>
          )}

          <form onSubmit={submitProduct}>

            <label>
              Product title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Premium Denim Jacket"
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell buyers about your product..."
                rows="4"
                required
              />
            </label>

            <div className="two-column">

              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select category
                  </option>

                  <option>Jacket</option>
                  <option>Hoodie</option>
                  <option>T-Shirt</option>
                  <option>Shirt</option>
                  <option>Jeans</option>
                  <option>Dress</option>
                  <option>Shoes</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Size
                <select
                  name="size"
                  value={form.size}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select size
                  </option>

                  <option>XS</option>
                  <option>S</option>
                  <option>M</option>
                  <option>L</option>
                  <option>XL</option>
                  <option>XXL</option>
                </select>
              </label>

            </div>

            <div className="two-column">

              <label>
                Condition
                <select
                  name="condition"
                  value={form.condition}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select condition
                  </option>

                  <option>Like New</option>
                  <option>Good</option>
                  <option>Used</option>
                </select>
              </label>

              <label>
                Price ₹
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="799"
                  min="0"
                  required
                />
              </label>

            </div>

            <label>
              Product image URL
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </label>

            {form.image && (
              <div className="preview-box">
                <img
                  src={form.image}
                  alt="Preview"
                />
              </div>
            )}

            <button
              className="form-submit"
              disabled={loading}
            >
              {loading
                ? "Listing..."
                : "List Product →"}
            </button>

          </form>

        </div>

      </main>

    </div>
  );
}

export default ListProduct;