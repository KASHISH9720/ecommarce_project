import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:5000";

// Default fashion image
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85";

function SwapProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [imageError, setImageError] = useState(false);

  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/products/${id}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message || "Product details not found"
        );
        return;
      }

      setProduct(data.product);
    } catch (error) {
      console.error("PRODUCT DETAILS ERROR:", error);

      setMessage(
        "Product details load nahi ho rahi."
      );
    } finally {
      setLoading(false);
    }
  };

  // Image URL prepare
  const getImageUrl = () => {
    if (!product?.image || imageError) {
      return DEFAULT_IMAGE;
    }

    // Already complete URL
    if (
      product.image.startsWith("http://") ||
      product.image.startsWith("https://")
    ) {
      return product.image;
    }

    // Backend uploaded image
    if (product.image.startsWith("/")) {
      return `${API_URL}${product.image}`;
    }

    return `${API_URL}/${product.image}`;
  };

  const handleConfirmSwap = async () => {
    if (!token) {
      setMessage("Please login first.");
      return;
    }

    try {
      setMessage("Sending swap request...");

      const response = await fetch(
        `${API_URL}/api/swaps`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: product._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "Swap request send nahi hui."
        );
        return;
      }

      setMessage(
        "Swap request successfully sent ✅"
      );
    } catch (error) {
      console.error("SWAP ERROR:", error);

      setMessage(
        "Server error. Please try again."
      );
    }
  };

  if (loading) {
    return (
      <div className="swap-page">
        <div className="swap-loading">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="swap-page">
        <div className="product-not-found">
          <div className="not-found-icon">
            👕
          </div>

          <h2>Product Not Found</h2>

          <p>
            {message ||
              "This product is no longer available."}
          </p>

          <button
            onClick={() => navigate("/")}
            className="swap-back-btn"
          >
            ← Back to Shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="swap-page">

      {/* NAVBAR */}

      <header className="swap-navbar">

        <button
          className="swap-back-btn"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <div className="swap-brand">
          <div className="swap-brand-icon">
            ♻
          </div>

          <div>
            <h2>SwapStyle</h2>
            <span>Fashion Marketplace</span>
          </div>
        </div>

        <button
          className="shop-btn"
          onClick={() => navigate("/")}
        >
          Shop
        </button>

      </header>


      {/* PRODUCT DETAILS */}

      <main className="swap-product-container">

        <div className="swap-product-card">

          {/* IMAGE SECTION */}

          <div className="swap-image-section">

            <div className="swap-main-image">

              <img
                src={getImageUrl()}
                alt={product.title}
                onError={() => setImageError(true)}
              />

            </div>

            <div className="image-label">
              ♻ Sustainable Fashion
            </div>

          </div>


          {/* DETAILS SECTION */}

          <div className="swap-details">

            <p className="swap-category">
              {product.category ||
                "FASHION"}
            </p>

            <h1>
              {product.title}
            </h1>

            <div className="swap-price">
              ₹
              {Number(
                product.price || 0
              ).toLocaleString("en-IN")}
            </div>


            {/* RATING */}

            <div className="swap-rating">

              <span className="stars">
                ★
              </span>

              <strong>
                {product.rating || 0}
              </strong>

              <span>
                ({product.reviews?.length || 0} reviews)
              </span>

            </div>


            {/* DESCRIPTION */}

            <div className="swap-info-section">

              <h3>
                Product Description
              </h3>

              <p>
                {product.description ||
                  "No description available for this product."}
              </p>

            </div>


            {/* PRODUCT INFORMATION */}

            <div className="swap-info-grid">

              <div className="swap-info-box">
                <span>SIZE</span>
                <strong>
                  {product.size || "N/A"}
                </strong>
              </div>

              <div className="swap-info-box">
                <span>CONDITION</span>
                <strong>
                  {product.condition ||
                    "Good"}
                </strong>
              </div>

              <div className="swap-info-box">
                <span>CATEGORY</span>
                <strong>
                  {product.category ||
                    "Fashion"}
                </strong>
              </div>

              <div className="swap-info-box">
                <span>SELLER</span>
                <strong>
                  {product.owner?.name ||
                    "User"}
                </strong>
              </div>

            </div>


            {/* SELLER */}

            <div className="seller-box">

              <div className="seller-avatar">
                {product.owner?.name
                  ?.charAt(0)
                  ?.toUpperCase() || "U"}
              </div>

              <div>
                <span>Listed by</span>

                <strong>
                  {product.owner?.name ||
                    "User"}
                </strong>

                {product.owner?.email && (
                  <small>
                    {product.owner.email}
                  </small>
                )}
              </div>

            </div>


            {/* SWAP BUTTON */}

            <button
              className="request-swap-btn"
              onClick={handleConfirmSwap}
            >
              <span>🔄</span>
              Request Swap
            </button>


            {message && (
              <div className="swap-message">
                {message}
              </div>
            )}


            <div className="swap-note">
              🔒 Your request is secure and
              will be sent to the product owner.
            </div>

          </div>

        </div>

      </main>


      {/* FOOTER */}

      <footer className="swap-footer">
        <p>
          © 2026 SwapStyle — Give Fashion
          a Second Life.
        </p>
      </footer>


      {/* PAGE CSS */}

      <style>{`

        * {
          box-sizing: border-box;
        }

        .swap-page {
          min-height: 100vh;
          background:
            linear-gradient(
              135deg,
              #faf8f4 0%,
              #f4eee6 100%
            );
          color: #29241f;
        }

        .swap-navbar {
          height: 78px;
          background: rgba(255,255,255,0.96);
          border-bottom: 1px solid #e8e0d7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 6%;
          position: sticky;
          top: 0;
          z-index: 20;
          backdrop-filter: blur(10px);
        }

        .swap-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .swap-brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #29241f;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
        }

        .swap-brand h2 {
          margin: 0;
          font-size: 21px;
          letter-spacing: -0.5px;
        }

        .swap-brand span {
          display: block;
          font-size: 11px;
          color: #8a8177;
          margin-top: 2px;
        }

        .swap-back-btn,
        .shop-btn {
          border: none;
          background: transparent;
          cursor: pointer;
          font-weight: 600;
          color: #29241f;
          padding: 10px 14px;
          border-radius: 10px;
        }

        .swap-back-btn:hover,
        .shop-btn:hover {
          background: #f0ebe5;
        }

        .swap-product-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 55px 25px;
        }

        .swap-product-card {
          background: white;
          border-radius: 28px;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
          box-shadow:
            0 25px 70px rgba(45,35,25,0.10);
        }

        .swap-image-section {
          padding: 25px;
          background: #eee7df;
          position: relative;
        }

        .swap-main-image {
          width: 100%;
          height: 650px;
          border-radius: 20px;
          overflow: hidden;
          background: #ded5ca;
        }

        .swap-main-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .image-label {
          position: absolute;
          bottom: 45px;
          left: 45px;
          background: rgba(255,255,255,0.92);
          padding: 11px 16px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          box-shadow:
            0 5px 20px rgba(0,0,0,0.08);
        }

        .swap-details {
          padding: 55px 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .swap-category {
          color: #9a7650;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          margin: 0 0 12px;
          text-transform: uppercase;
        }

        .swap-details h1 {
          margin: 0;
          font-size: 43px;
          line-height: 1.08;
          letter-spacing: -1.5px;
        }

        .swap-price {
          font-size: 31px;
          font-weight: 800;
          margin-top: 18px;
        }

        .swap-rating {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          color: #777;
          font-size: 14px;
        }

        .stars {
          color: #e2a52f;
          font-size: 19px;
        }

        .swap-info-section {
          margin-top: 30px;
        }

        .swap-info-section h3 {
          margin: 0 0 9px;
          font-size: 16px;
        }

        .swap-info-section p {
          color: #706a64;
          line-height: 1.75;
          margin: 0;
          font-size: 15px;
        }

        .swap-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 25px;
        }

        .swap-info-box {
          background: #f8f5f1;
          border-radius: 13px;
          padding: 14px 16px;
        }

        .swap-info-box span {
          display: block;
          color: #958c83;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .swap-info-box strong {
          display: block;
          margin-top: 5px;
          font-size: 14px;
        }

        .seller-box {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 25px;
          padding: 14px;
          border: 1px solid #eee7df;
          border-radius: 14px;
        }

        .seller-avatar {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          background: #29241f;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .seller-box span,
        .seller-box strong,
        .seller-box small {
          display: block;
        }

        .seller-box span {
          color: #999;
          font-size: 11px;
        }

        .seller-box strong {
          margin-top: 2px;
        }

        .seller-box small {
          color: #999;
          margin-top: 2px;
        }

        .request-swap-btn {
          width: 100%;
          margin-top: 22px;
          padding: 17px;
          border: none;
          border-radius: 13px;
          background: #29241f;
          color: white;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s;
        }

        .request-swap-btn:hover {
          transform: translateY(-2px);
          background: #40382f;
          box-shadow:
            0 10px 25px rgba(41,36,31,0.18);
        }

        .request-swap-btn span {
          margin-right: 8px;
        }

        .swap-message {
          margin-top: 15px;
          padding: 13px;
          border-radius: 10px;
          background: #f0f7ef;
          color: #376035;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
        }

        .swap-note {
          text-align: center;
          color: #999;
          font-size: 11px;
          margin-top: 13px;
        }

        .swap-loading {
          min-height: 70vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #777;
        }

        .loading-spinner {
          width: 38px;
          height: 38px;
          border: 4px solid #ddd;
          border-top-color: #29241f;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-bottom: 15px;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .product-not-found {
          width: 90%;
          max-width: 500px;
          margin: 100px auto;
          padding: 45px;
          background: white;
          border-radius: 20px;
          text-align: center;
          box-shadow:
            0 20px 50px rgba(0,0,0,0.08);
        }

        .not-found-icon {
          font-size: 60px;
        }

        .product-not-found h2 {
          margin: 15px 0 8px;
        }

        .product-not-found p {
          color: #777;
          margin-bottom: 25px;
        }

        .swap-footer {
          text-align: center;
          padding: 25px;
          color: #958c83;
          font-size: 13px;
        }

        @media (max-width: 850px) {

          .swap-navbar {
            padding: 0 20px;
          }

          .swap-product-container {
            padding: 25px 15px;
          }

          .swap-product-card {
            grid-template-columns: 1fr;
          }

          .swap-main-image {
            height: 450px;
          }

          .swap-details {
            padding: 35px 25px;
          }

          .swap-details h1 {
            font-size: 34px;
          }

        }

        @media (max-width: 500px) {

          .swap-brand {
            display: none;
          }

          .swap-main-image {
            height: 360px;
          }

          .swap-info-grid {
            grid-template-columns: 1fr;
          }

          .swap-details h1 {
            font-size: 29px;
          }

        }

      `}</style>

    </div>
  );
}

export default SwapProduct;