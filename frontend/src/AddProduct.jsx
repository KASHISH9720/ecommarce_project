import { useState } from "react";

const API_URL = "http://localhost:5000";

function AddProduct({ token, onProductCreated, onMessage, onClose }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    size: "",
    condition: "",
    price: "",
    image: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      onMessage("Please login first");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            size: form.size.trim(),
            condition: form.condition.trim(),
            price: Number(form.price),
            image: form.image.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        onMessage(
          data.message || "Unable to create product"
        );
        return;
      }

      onMessage("Product created successfully ✅");

      setForm({
        title: "",
        description: "",
        category: "",
        size: "",
        condition: "",
        price: "",
        image: "",
      });

      if (onProductCreated) {
        onProductCreated();
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("CREATE PRODUCT ERROR:", error);
      onMessage("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-modal">
      <button
        className="close-button"
        onClick={onClose}
        type="button"
      >
        ✕
      </button>

      <p className="small-heading">SELL / SWAP</p>

      <h2>List Your Product</h2>

      <p className="add-product-subtitle">
        Add clothes to sell or exchange with other users.
      </p>

      <form
        className="add-product-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="title"
          placeholder="Product Title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          rows="4"
          placeholder="Product Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <div className="form-row">
          <input
            type="text"
            name="category"
            placeholder="Category e.g. Jacket"
            value={form.category}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="size"
            placeholder="Size e.g. M"
            value={form.size}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <input
            type="text"
            name="condition"
            placeholder="Condition e.g. Good"
            value={form.condition}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            min="0"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>

        <input
          type="text"
          name="image"
          placeholder="Image URL (optional)"
          value={form.image}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="create-product-btn"
          disabled={loading}
        >
          {loading
            ? "Creating Product..."
            : "List Product"}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;