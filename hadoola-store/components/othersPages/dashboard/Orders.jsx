"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { orderAPI } from "@/services/api";

export default function Orders() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const response = await orderAPI.getAll({ page });

      // Handle Laravel paginated response structure
      if (response.data && Array.isArray(response.data)) {
        // Paginated response: { data: [...], current_page, last_page, ... }
        setOrders(response.data);
        setPagination({
          current_page: response.current_page || 1,
          last_page: response.last_page || 1,
          per_page: response.per_page || 10,
          total: response.total || 0,
        });
      } else if (Array.isArray(response)) {
        // Non-paginated response (fallback)
        setOrders(response);
        setPagination({
          current_page: 1,
          last_page: 1,
          per_page: response.length,
          total: response.length,
        });
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, []);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.last_page) {
      fetchOrders(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderPagination = () => {
    if (pagination.last_page <= 1) return null;

    const pages = [];
    const { current_page, last_page } = pagination;

    // Calculate page range to show
    let startPage = Math.max(1, current_page - 2);
    let endPage = Math.min(last_page, current_page + 2);

    // Adjust range if near boundaries
    if (current_page <= 3) {
      endPage = Math.min(5, last_page);
    }
    if (current_page >= last_page - 2) {
      startPage = Math.max(1, last_page - 4);
    }

    // Add first page if not in range
    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) pages.push("...");
    }

    // Add page numbers in range
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    // Add last page if not in range
    if (endPage < last_page) {
      if (endPage < last_page - 1) pages.push("...");
      pages.push(last_page);
    }

    return (
      <div className="d-flex align-items-center justify-content-between mt-4 mb-4">
        <div className="pagination-info">
          <span>
            Showing {(current_page - 1) * pagination.per_page + 1} to{" "}
            {Math.min(current_page * pagination.per_page, pagination.total)} of{" "}
            {pagination.total} orders
          </span>
        </div>
        <div className="pagination-controls d-flex align-items-center gap-2">
          <button
            className="tf-btn btn-outline animate-hover-btn"
            onClick={() => handlePageChange(current_page - 1)}
            disabled={current_page === 1 || loading}
          >
            Previous
          </button>
          {pages.map((page, index) => {
            if (page === "...") {
              return (
                <span key={`ellipsis-${index}`} className="px-2">
                  ...
                </span>
              );
            }
            return (
              <button
                key={page}
                className={`tf-btn ${
                  page === current_page ? "btn-fill" : "btn-outline"
                } animate-hover-btn`}
                onClick={() => handlePageChange(page)}
                disabled={loading}
              >
                {page}
              </button>
            );
          })}
          <button
            className="tf-btn btn-outline animate-hover-btn"
            onClick={() => handlePageChange(current_page + 1)}
            disabled={current_page === last_page || loading}
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  if (loading && orders.length === 0) {
    return <div className="text-center mt-5">Loading orders...</div>;
  }

  return (
    <div className="my-account-content account-order">
      <div className="wrap-account-order">
        <table>
          <thead>
            <tr>
              <th className="fw-6">{t("dashboard.order")}</th>
              <th className="fw-6">{t("dashboard.date")}</th>
              <th className="fw-6">{t("dashboard.status")}</th>
              <th className="fw-6">{t("dashboard.total")}</th>
              <th className="fw-6">{t("dashboard.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order.id} className="tf-order-item">
                  <td>#{order.id}</td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>{order.status}</td>
                  <td>
                    $
                    {parseFloat(order.total_price || order.total || 0).toFixed(
                      2
                    )}{" "}
                    for {order.items_count || order.items?.length || 0} items
                  </td>
                  <td>
                    <Link
                      href={`/my-account-orders-details?id=${order.id}`}
                      className="tf-btn btn-fill animate-hover-btn rounded-0 justify-content-center"
                    >
                      <span>{t("dashboard.view")}</span>
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {renderPagination()}
      </div>
    </div>
  );
}
