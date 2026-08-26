import { Link } from "react-router-dom";
import "./App.css";

function Profile() {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!user) {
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
          <div>🔐</div>
          <h2>Please login first</h2>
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
            <strong>ReWear</strong>
            <span>Fashion Marketplace</span>
          </div>
        </Link>

        <Link to="/" className="outline-btn">
          Home
        </Link>

      </header>

      <main className="profile-page">

        <div className="profile-cover"></div>

        <div className="profile-card">

          <div className="profile-avatar">
            {user.name
              ?.charAt(0)
              .toUpperCase()}
          </div>

          <h1>{user.name}</h1>

          <p>{user.email}</p>

          <div className="profile-actions">

            <Link
              to="/my-products"
              className="primary-btn"
            >
              My Products
            </Link>

            <Link
              to="/orders"
              className="outline-btn"
            >
              My Orders
            </Link>

          </div>

          <div className="profile-info-grid">

            <div>
              <span>Name</span>
              <strong>{user.name}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>

            <div>
              <span>Account</span>
              <strong>Active</strong>
            </div>

            <div>
              <span>Member</span>
              <strong>ReWear Community</strong>
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Profile;