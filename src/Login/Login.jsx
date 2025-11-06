import React, { useState } from "react";
import axios from "axios";
import Joi from "joi";
import { useNavigate } from "react-router-dom";

export default function Login(props) {
  const [user, setUser] = useState({
    email: "",
    password: "",
  });

  const [validationErrors, setValidationErrors] = useState([]); // Joi errors
  const [apiError, setApiError] = useState(""); // API message
  const [loading, setLoading] = useState(false);

  const navigateTo = useNavigate();

  // ✅ Joi schema (TLD check disabled to avoid "Built-in TLD list disabled")
  const rules = Joi.object({
    email: Joi.string()
      .email({ tlds: { allow: false } })
      .required()
      .messages({
        "string.email": "Email must be valid",
        "string.empty": "Email is required",
        "any.required": "Email is required",
      }),
    password: Joi.string()
      .pattern(/^[A-Za-z0-9]{6,30}$/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be 6–30 characters (letters/numbers only)",
        "string.empty": "Password is required",
        "any.required": "Password is required",
      }),
  });

  function validate() {
    const result = rules.validate(user, { abortEarly: false });
    if (result.error) {
      setValidationErrors(result.error.details);
      return false;
    }
    setValidationErrors([]);
    return true;
  }

  function showFieldErrors(field) {
    return validationErrors
      .filter((e) => e.message.toLowerCase().includes(field.toLowerCase()))
      .map((e, i) => (
        <p key={i} className="text-danger">
          {e.message}
        </p>
      ));
  }

  async function handleLogin(e) {
    e.preventDefault();
    setApiError("");

    if (!validate()) return;

    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://ecommerce.routemisr.com/api/v1/auth/signin",
        user
      );

      // Expected: { message: "success", token: "..." , user: {...} }
      if (data?.message === "success") {
        // store token if your app needs it
        localStorage.setItem("token", data.token);

        // flip any parent state that controls "logged-in" UI
        props?.setIslogin?.(true);

        // go home
        navigateTo("/home");
      } else {
        setApiError(data?.message || "Login failed. Please try again.");
      }
    } catch (err) {
      const apiMsg =
        err?.response?.data?.message ||
        err?.response?.data?.errors ||
        "Login failed. Check your email/password.";
      setApiError(typeof apiMsg === "string" ? apiMsg : JSON.stringify(apiMsg));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="container" style={{ maxWidth: 520 }}>
        <h1 className="mb-4">Login</h1>

        <form onSubmit={handleLogin}>
          {/* Email */}
          <div className="mb-3">
            <label htmlFor="email" className="mb-1">
              Email:
            </label>
            <input
              id="email"
              className="form-control"
              type="email"
              value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              placeholder="you@example.com"
            />
            {showFieldErrors("email")}
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="password" className="mb-1">
              Password:
            </label>
            <input
              id="password"
              className="form-control"
              type="password"
              value={user.password}
              onChange={(e) => setUser({ ...user, password: e.target.value })}
              placeholder="••••••"
            />
            {showFieldErrors("password")}
          </div>

          {/* Submit */}
          <button className="btn btn-info" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {apiError && <p className="text-danger mt-3">{apiError}</p>}
      </div>
    </div>
  );
}
