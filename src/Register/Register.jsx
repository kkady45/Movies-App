import React, { useState } from "react";
import axios from "axios";
import Joi from "joi";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    rePassword: "",
    phone: "",
  });

  const [validationErrors, setValidationErrors] = useState([]); // Joi validation errors
  const [apiError, setApiError] = useState(""); // Error from API
  const [loading, setLoading] = useState(false);

  const navigateTo = useNavigate();

  // ✅ Joi validation schema
  const rules = Joi.object({
    name: Joi.string().min(3).required().messages({
      "string.min": "Name must be at least 3 characters",
      "string.empty": "Name is required",
    }),
    email: Joi.string()
      .email({ tlds: { allow: false } }) // 👈 Fix for TLD list error
      .required()
      .messages({
        "string.email": "Email must be valid",
        "string.empty": "Email is required",
      }),
    password: Joi.string()
      .pattern(/^[A-Za-z0-9]{6,30}$/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be 6–30 characters (letters/numbers only)",
        "string.empty": "Password is required",
      }),
    rePassword: Joi.any().valid(Joi.ref("password")).required().messages({
      "any.only": "Passwords must match",
      "any.required": "Please confirm your password",
    }),
    phone: Joi.string()
      .pattern(/^[0-9+\-\s]{7,20}$/)
      .required()
      .messages({
        "string.pattern.base": "Phone must be a valid number",
        "string.empty": "Phone is required",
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

  async function register() {
    setApiError("");
    if (!validate()) return;

    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://ecommerce.routemisr.com/api/v1/auth/signup",
        user
      );

      if (data?.message === "success") {
        navigateTo("/login");
      } else {
        setApiError("Registration failed. Please try again.");
      }
    } catch (err) {
      const apiMsg =
        err?.response?.data?.message ||
        err?.response?.data?.errors ||
        "Registration failed. Please check your details.";
      setApiError(typeof apiMsg === "string" ? apiMsg : JSON.stringify(apiMsg));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mt-3">
      <h1>Registration Form</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          register();
        }}
      >
        {/* name */}
        <div className="mb-2">
          <label className="mb-1" htmlFor="name">
            Name:
          </label>
          <input
            id="name"
            className="form-control"
            type="text"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          {showFieldErrors("name")}
        </div>

        {/* email */}
        <div className="mb-2">
          <label className="mb-1" htmlFor="email">
            Email:
          </label>
          <input
            id="email"
            className="form-control"
            type="email"
            value={user.email}
            onChange={(e) => setUser({ ...user, email: e.target.value })}
          />
          {showFieldErrors("email")}
        </div>

        {/* password */}
        <div className="mb-2">
          <label className="mb-1" htmlFor="password">
            Password:
          </label>
          <input
            id="password"
            className="form-control"
            type="password"
            value={user.password}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
          />
          {showFieldErrors("password")}
        </div>

        {/* rePassword */}
        <div className="mb-2">
          <label className="mb-1" htmlFor="rePassword">
            Re-enter Password:
          </label>
          <input
            id="rePassword"
            className="form-control"
            type="password"
            value={user.rePassword}
            onChange={(e) => setUser({ ...user, rePassword: e.target.value })}
          />
          {showFieldErrors("repassword")}
          {showFieldErrors("rePassword")}
        </div>

        {/* phone */}
        <div className="mb-2">
          <label className="mb-1" htmlFor="phone">
            Phone:
          </label>
          <input
            id="phone"
            className="form-control"
            type="tel"
            value={user.phone}
            onChange={(e) => setUser({ ...user, phone: e.target.value })}
          />
          {showFieldErrors("phone")}
        </div>

        {/* submit */}
        <div className="mb-2">
          <button className="btn btn-info" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </div>
      </form>

      {apiError && <p className="text-danger">{apiError}</p>}
    </div>
  );
}
