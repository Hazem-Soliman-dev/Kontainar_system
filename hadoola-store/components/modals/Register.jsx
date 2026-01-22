"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useContextElement } from "@/context/Context";

export default function Register() {
  const { t } = useClientTranslation();
  const { register } = useContextElement();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate password confirmation
    if (formData.password !== formData.password_confirmation) {
      setError("The passwords you entered do not match. Please try again.");
      return;
    }

    // Validate password length
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });

      if (result.success) {
        // Close modal
        const modal = document.getElementById("register");
        const modalInstance = window.bootstrap?.Modal?.getInstance(modal);
        if (modalInstance) {
          modalInstance.hide();
        } else {
          modal?.classList.remove("show");
          modal.style.display = "none";
          document.querySelector(".modal-backdrop")?.remove();
        }

        // Reset form
        setFormData({
          name: "",
          email: "",
          password: "",
          password_confirmation: "",
        });
      } else {
        setError(
          result.error ||
            "Unable to create your account. Please try again later."
        );
      }
    } catch (err) {
      setError(
        err.userMessage ||
          err.message ||
          "An unexpected error occurred. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div
      className="modal modalCentered fade form-sign-in modal-part-content"
      id="register"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="header">
            <div className="demo-title">{t("modal.register.title")}</div>
            <span
              className="icon-close icon-close-popup"
              data-bs-dismiss="modal"
            />
          </div>
          <div className="tf-login-form">
            <form onSubmit={handleSubmit} className="">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
                <label className="tf-field-label" htmlFor="">
                  {t("modal.register.first_name")}
                </label>
              </div>
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="email"
                  autoComplete="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
                <label className="tf-field-label" htmlFor="">
                  {t("modal.register.email")}
                </label>
              </div>
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <label className="tf-field-label" htmlFor="">
                  {t("modal.register.password")}
                </label>
              </div>
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="password"
                  required
                  name="password_confirmation"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <label className="tf-field-label" htmlFor="">
                  Confirm Password
                </label>
              </div>
              <div className="bottom">
                <div className="w-100">
                  <button
                    type="submit"
                    className="tf-btn btn-fill animate-hover-btn radius-3 w-100 justify-content-center"
                    disabled={loading}
                  >
                    <span>
                      {loading
                        ? "Creating account..."
                        : t("modal.register.submit")}
                    </span>
                  </button>
                </div>
                <div className="w-100">
                  <a
                    href="#login"
                    data-bs-toggle="modal"
                    className="btn-link fw-6 w-100 link"
                  >
                    {t("modal.register.already_have_account")} {t("login")} here
                    <i className="icon icon-arrow1-top-left" />
                  </a>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
