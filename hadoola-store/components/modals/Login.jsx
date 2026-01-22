"use client";
import React, { useState } from "react";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useContextElement } from "@/context/Context";

export default function Login() {
  const { t } = useClientTranslation();
  const { login } = useContextElement();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(formData);

      if (result.success) {
        // Close modal
        const modal = document.getElementById("login");
        const modalInstance = window.bootstrap?.Modal?.getInstance(modal);
        if (modalInstance) {
          modalInstance.hide();
        } else {
          modal?.classList.remove("show");
          modal.style.display = "none";
          document.querySelector(".modal-backdrop")?.remove();
        }

        // Reset form
        setFormData({ email: "", password: "" });
      } else {
        setError(
          result.error ||
            "Unable to log you in. Please check your credentials and try again."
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
      id="login"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="header">
            <div className="demo-title">{t("modal.login.title")}</div>
            <span
              className="icon-close icon-close-popup"
              data-bs-dismiss="modal"
            />
          </div>
          <div className="tf-login-form">
            <form onSubmit={handleSubmit} className="" acceptCharset="utf-8">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
                <label className="tf-field-label" htmlFor="">
                  {t("modal.login.email")}
                </label>
              </div>
              <div className="tf-field style-1">
                <input
                  className="tf-field-input tf-input"
                  placeholder=" "
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />
                <label className="tf-field-label" htmlFor="">
                  {t("modal.login.password")}
                </label>
              </div>
              <div>
                <a
                  href="#forgotPassword"
                  data-bs-toggle="modal"
                  className="btn-link link"
                >
                  {t("modal.login.forgot_password")}
                </a>
              </div>
              <div className="bottom">
                <div className="w-100">
                  <button
                    type="submit"
                    className="tf-btn btn-fill animate-hover-btn radius-3 w-100 justify-content-center"
                    disabled={loading}
                  >
                    <span>
                      {loading ? "Logging in..." : t("modal.login.submit")}
                    </span>
                  </button>
                </div>
                <div className="w-100">
                  <a
                    href="#register"
                    data-bs-toggle="modal"
                    className="btn-link fw-6 w-100 link"
                  >
                    {t("modal.login.new_customer")}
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
