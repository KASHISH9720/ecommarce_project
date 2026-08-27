import { API_URL, resolveImageUrl } from "./api";
import { useEffect, useState } from "react";

function MyProducts({
  token,
  user,
  onMessage,
  onProductsChanged,
  onClose,
}) {
  const resolvedToken =
    token || localStorage.getItem("token") || "";

  const resolvedUser =
    user ||
    JSON.parse(localStorage.getItem("user") || "null");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingProduct, setEditingProduct] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    size: "",
    condition: "",
    price: "",
    image: "",
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    loadMyProducts();
  }, [resolvedToken, resolvedUser?._id, resolvedUser?.id]);

  const getCurrentUserId = () => {
    return (
      resolvedUser?._id ||
      resolvedUser?.id ||
      resolvedUser?.user?._id ||
      ""
    ).toString();
  };

  const loadMyProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/products`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        onMessage?.(
          data.message || "Unable to load products"
        );
        return;
      }

      const currentUserId = getCurrentUserId();

      const ownProducts = (data.products || []).filter(
        (product) => {
          const ownerId =
            product.owner?._id ||
            product.owner ||
            "";

          return (
            ownerId.toString() === currentUserId
          );
        }
      );

      setProducts(ownProducts);
    } catch (error) {
      console.error(
        "MY PRODUCTS ERROR:",
        error
      );

      onMessage?.(
        "Server Eroor  Plese check the server connection"
      );
    } finally {
      setLoading(false);
    }
  };

  const totalValue = products.reduce(
    (total, product) =>
      total + Number(product.price || 0),
    0
  );

  const averagePrice =
    products.length > 0
      ? totalValue / products.length
      : 0;

  const startEdit = (product) => {
    setEditingProduct(product);

    setEditForm({
      title: product.title || "",
      description: product.description || "",
      category: product.category || "",
      size: product.size || "",
      condition: product.condition || "",
      price: product.price ?? "",
      image: product.image || "",
    });
  };

  const cancelEdit = () => {
    setEditingProduct(null);

    setEditForm({
      title: "",
      description: "",
      category: "",
      size: "",
      condition: "",
      price: "",
      image: "",
    });
  };

  const handleEditChange = (e) => {
    setEditForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const updateProduct = async (e) => {
    e.preventDefault();

    if (!editingProduct) {
      return;
    }

    if (!resolvedToken) {
      onMessage?.("Please login first");
      return;
    }

    if (
      !editForm.title.trim() ||
      !editForm.description.trim() ||
      !editForm.category.trim() ||
      !editForm.size.trim() ||
      !editForm.condition.trim()
    ) {
      onMessage?.("Please fill all required fields");
      return;
    }

    if (
      editForm.price === "" ||
      Number(editForm.price) < 0
    ) {
      onMessage?.("Please enter a valid price");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/api/products/${editingProduct._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resolvedToken}`,
          },
          body: JSON.stringify({
            title: editForm.title.trim(),
            description: editForm.description.trim(),
            category: editForm.category.trim(),
            size: editForm.size.trim(),
            condition: editForm.condition.trim(),
            price: Number(editForm.price),
            image: editForm.image.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        onMessage?.(
          data.message || "Unable to update product"
        );
        return;
      }

      const updatedProduct =
        data.product || editingProduct;

      setProducts((current) =>
        current.map((product) =>
          product._id === editingProduct._id
            ? updatedProduct
            : product
        )
      );

      setEditingProduct(null);

      setEditForm({
        title: "",
        description: "",
        category: "",
        size: "",
        condition: "",
        price: "",
        image: "",
      });

      onProductsChanged?.();

      onMessage?.(
        "Product updated successfully ✅"
      );
    } catch (error) {
      console.error(
        "UPDATE PRODUCT ERROR:",
        error
      );

      onMessage?.("Server error");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
      return;
    }

    if (!resolvedToken) {
      onMessage?.("Please login first");
      return;
    }

    try {
      setDeletingId(productId);

      const response = await fetch(
        `${API_URL}/api/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${resolvedToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        onMessage?.(
          data.message || "Unable to delete product"
        );
        return;
      }

      setProducts((current) =>
        current.filter(
          (product) =>
            product._id !== productId
        )
      );

      onProductsChanged?.();

      onMessage?.(
        "Product deleted successfully ✅"
      );
    } catch (error) {
      console.error(
        "DELETE PRODUCT ERROR:",
        error
      );

      onMessage?.("Server error");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="panel-modal wide-modal">

      <button
        className="close-button"
        onClick={onClose}
        type="button"
      >
        ✕
      </button>

      <p className="small-heading">
        SELLER DASHBOARD
      </p>

      <h2>
        My Products
      </h2>

      <p className="muted">
        Products listed by{" "}
        {resolvedUser?.name || "you"}.
      </p>

      {/* SELLER STATS */}

      <div className="seller-stats">

        <div className="seller-stat-card">
          <span>
            Products
          </span>

          <strong>
            {products.length}
          </strong>
        </div>

        <div className="seller-stat-card">
          <span>
            Total Value
          </span>

          <strong>
            ₹{totalValue.toFixed(0)}
          </strong>
        </div>

        <div className="seller-stat-card">
          <span>
            Average Price
          </span>

          <strong>
            ₹{averagePrice.toFixed(0)}
          </strong>
        </div>

      </div>

      {loading ? (
        <div className="empty-state compact">
          Loading your products...
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state compact">

          <div className="empty-icon">
            👕
          </div>

          <h3>
            No products listed
          </h3>

          <p>
            Click "+ List Product" to add
            your first item.
          </p>

        </div>
      ) : (
        <div className="my-products-grid">

          {products.map((product) => (
            <div
              className="my-product-card"
              key={product._id}
            >

              <div className="my-product-image">

                {product.image ? (
                  <img
                    src={resolveImageUrl(product.image)}
                    alt={product.title}
                  />
                ) : (
                  <span>
                    👕
                  </span>
                )}

              </div>

              <div className="my-product-info">

                <p className="product-category">
                  {product.category}
                </p>

                <h3>
                  {product.title}
                </h3>

                <p className="my-product-price">
                  ₹{product.price}
                </p>

                <div className="my-product-meta">

                  <span>
                    Size: {product.size}
                  </span>

                  <span>
                    {product.condition}
                  </span>

                </div>

                <p className="my-product-description">
                  {product.description}
                </p>

                <div className="inline-actions">

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() =>
                      startEdit(product)
                    }
                  >
                    ✏️ Edit
                  </button>

                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() =>
                      deleteProduct(
                        product._id
                      )
                    }
                    disabled={
                      deletingId ===
                      product._id
                    }
                  >
                    {deletingId === product._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>
      )}

      {/* EDIT PRODUCT MODAL */}

      {editingProduct && (
        <div className="inner-overlay">

          <div className="edit-product-card">

            <button
              className="close-button"
              onClick={cancelEdit}
              type="button"
            >
              ✕
            </button>

            <p className="small-heading">
              PRODUCT
            </p>

            <h2>
              Edit Product
            </h2>

            <form
              className="stack-form"
              onSubmit={updateProduct}
            >

              <input
                type="text"
                name="title"
                placeholder="Product Title"
                value={editForm.title}
                onChange={handleEditChange}
                required
              />

              <textarea
                name="description"
                rows="4"
                placeholder="Description"
                value={
                  editForm.description
                }
                onChange={handleEditChange}
                required
              />

              <div className="form-row">

                <input
                  type="text"
                  name="category"
                  placeholder="Category"
                  value={
                    editForm.category
                  }
                  onChange={handleEditChange}
                  required
                />

                <input
                  type="text"
                  name="size"
                  placeholder="Size"
                  value={editForm.size}
                  onChange={handleEditChange}
                  required
                />

              </div>

              <div className="form-row">

                <input
                  type="text"
                  name="condition"
                  placeholder="Condition"
                  value={
                    editForm.condition
                  }
                  onChange={handleEditChange}
                  required
                />

                <input
                  type="number"
                  min="0"
                  name="price"
                  placeholder="Price"
                  value={editForm.price}
                  onChange={handleEditChange}
                  required
                />

              </div>

              <input
                type="text"
                name="image"
                placeholder="Image URL"
                value={editForm.image}
                onChange={handleEditChange}
              />

              <div className="inline-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default MyProducts;

