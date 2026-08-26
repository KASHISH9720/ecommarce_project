import { Link } from "react-router-dom";
import "./App.css";

function Wishlist() {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  return (
    <div className="page">

      <header className="simple-header">

        <Link to="/" className="brand">
          <div className="brand-icon">♻</div>

          <div>
            <strong>Swap Style </strong>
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
            <span>YOUR SAVED STYLE</span>

            <h1>Wishlist ♡</h1>

            <p>
              Keep your favourite pieces close.
            </p>
          </div>

        </div>

        {!user ? (
          <div className="empty-box">

            <div>♡</div>

            <h2>
              Login to use your wishlist.
            </h2>

            <Link
              to="/"
              className="primary-btn"
            >
              Login / Shop
            </Link>

          </div>
        ) : (
          <div className="empty-box">

            <div>♡</div>

            <h2>Your wishlist is empty</h2>

            <p>
              Save products you love and
              find them here later.
            </p>

            <Link
              to="/"
              className="primary-btn"
            >
              Explore Products
            </Link>

          </div>
        )}

      </main>

    </div>
  );
}

export default Wishlist;