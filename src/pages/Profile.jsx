
import { useState, useEffect } from "react";

function Profile() {
  const savedProfile = JSON.parse(
    localStorage.getItem("userProfile") || "{}"
  );

  const [profile, setProfile] = useState(savedProfile);
  const [originalProfile, setOriginalProfile] = useState(savedProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // FETCH PROFILE FROM MYSQL
  useEffect(() => {
    const fetchProfile = async () => {
      const userId = savedProfile.userId;

      if (!userId) {
        setError("User information not found. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/profile/${userId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch profile.");
        }

        setProfile(data.user);
        setOriginalProfile(data.user);

        localStorage.setItem(
          "userProfile",
          JSON.stringify(data.user)
        );

      } catch (err) {
        setError(err.message || "Unable to connect to server.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // SAVE PROFILE TO MYSQL
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!profile.userId) {
      setError("User ID not found. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/profile/${profile.userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: profile.name,
            email: profile.email,
            age: profile.age,
            activityLevel: profile.activityLevel
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      const updatedProfile = {
        ...profile,
        ...data.user
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      localStorage.setItem(
        "userProfile",
        JSON.stringify(updatedProfile)
      );

      setIsEditing(false);
      setMessage("Profile updated successfully! ✓");

      setTimeout(() => {
        setMessage("");
      }, 2500);

    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setSaving(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="profile-page">
        <h2>Loading profile...</h2>
      </div>
    );
  }

  return (
    <div className="profile-page">

      {/* PAGE HEADER */}
      <div className="page-header">
        <h1>My Profile</h1>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="profile-container">

        {/* LEFT - PROFILE CARD */}
        <div className="profile-card">

          <div className="profile-avatar">
            {profile.name
              ? profile.name.charAt(0).toUpperCase()
              : "U"}
          </div>

          <h2>{profile.name || "User"}</h2>

          <p>
            {profile.email?.trim().toLowerCase() ||
              "No email available"}
          </p>

          <div className="profile-status">
            <span>●</span>
            Active Member
          </div>

        </div>

        {/* RIGHT - PERSONAL INFORMATION */}
        <div className="profile-details">

          <h2>Personal Information</h2>

          {isEditing ? (

            /* EDIT FORM */

            <form onSubmit={handleSave}>

              <div className="info-grid">

                <div className="form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="name"
                    value={profile.name || ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={profile.email || ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Age</label>

                  <input
                    type="number"
                    name="age"
                    value={profile.age || ""}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Activity Level</label>

                  <select
                    name="activityLevel"
                    value={profile.activityLevel || "Moderate"}
                    onChange={handleChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Moderate">Moderate</option>
                    <option value="High">High</option>
                  </select>
                </div>

              </div>

              {/* BUTTONS */}
              <div className="profile-actions">

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "✓ Save Changes"}
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    setProfile(originalProfile);
                    setIsEditing(false);
                    setError("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

              </div>

            </form>

          ) : (

            /* VIEW PROFILE */

            <>
              <div className="info-grid">

                <div className="info-item">
                  <span>👤 Full Name</span>
                  <strong>
                    {profile.name || "Not available"}
                  </strong>
                </div>

                <div className="info-item">
                  <span>📧 Email</span>
                  <strong>
                    {profile.email?.trim().toLowerCase() ||
                      "Not available"}
                  </strong>
                </div>

                <div className="info-item">
                  <span>🎂 Age</span>
                  <strong>
                    {profile.age || "Not available"}
                  </strong>
                </div>

                <div className="info-item">
                  <span>🏃 Activity Level</span>
                  <strong>
                    {profile.activityLevel || "Not available"}
                  </strong>
                </div>

              </div>

              {/* EDIT BUTTON */}
              <div className="edit-profile-area">

                <button
                  className="primary-btn"
                  onClick={() => setIsEditing(true)}
                >
                  ✏️ Edit Profile
                </button>

              </div>
            </>

          )}

        </div>

      </div>

    </div>
  );
}

export default Profile;
