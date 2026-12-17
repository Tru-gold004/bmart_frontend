import { useState, useEffect } from "react";
import { CATEGORIES, STATES } from "../../Data/sampleData";
import ApiUrl from "../../constants/ApiUrl";

export default function ShopProfile() {
  const currentUser = JSON.parse(
    localStorage.getItem("bmart_current_user") || "null",
  );

  const [form, setForm] = useState({
    shopName: "",
    description: "",
    category: CATEGORIES[0],
    state: STATES[0],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // GET SHOP DETAILS FROM DATABASE
  useEffect(() => {
    const fetchShop = async () => {
      if (!currentUser) {
        setError("Please login to view your shop.");
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("bmart_token");

      if (!token) {
        setError("Please login to access your shop profile.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(ApiUrl.SHOP_PROFILE, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load shop details.");
        }

        if (data.shop) {
          setForm({
            shopName: data.shop.shopName || "",
            description: data.shop.description || "",
            category: data.shop.category || CATEGORIES[0],
            state: data.shop.state || STATES[0],
          });
        } else {
          setForm({
            shopName: currentUser.shopName || "",
            description: "",
            category: currentUser.category || CATEGORIES[0],
            state: currentUser.state || STATES[0],
          });
        }
      } catch (err) {
        console.error("Fetch shop error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, []);

  const change = (e) => {
    setSaved(false);
    setError("");

    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  // SAVE SHOP DETAILS TO DATABASE
  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setSaved(false);

    if (!form.shopName.trim()) {
      return setError("Shop name is required.");
    }

    const token = localStorage.getItem("bmart_token");

    if (!token) {
      return setError("Please login again to save your shop.");
    }

    setSaving(true);

    try {
      const response = await fetch(ApiUrl.SHOP_PROFILE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shopName: form.shopName.trim(),
          description: form.description,
          category: form.category,
          state: form.state,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save shop details.");
      }

      // Update local session details
      const updatedUser = {
        ...currentUser,
        shopName: form.shopName.trim(),
        category: form.category,
        state: form.state,
      };

      localStorage.setItem("bmart_current_user", JSON.stringify(updatedUser));

      setSaved(true);
    } catch (err) {
      console.error("Save shop error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="muted">Loading shop details...</p>;
  }

  return (
    <section>
      <h2>My Shop</h2>

      <form className="form" onSubmit={submit}>
        <label>
          Shop name
          <input
            name="shopName"
            value={form.shopName}
            onChange={change}
            required
          />
        </label>

        <label>
          Category
          <select name="category" value={form.category} onChange={change}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          State
          <select name="state" value={form.state} onChange={change}>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows="4"
            value={form.description}
            onChange={change}
          />
        </label>

        {error && <p className="error">{error}</p>}

        {saved && <p className="success">Shop details saved successfully.</p>}

        <button className="btn primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </section>
  );
}
