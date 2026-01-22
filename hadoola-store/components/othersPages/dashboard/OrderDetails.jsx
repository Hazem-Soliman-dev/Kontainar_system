"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { orderAPI } from "@/services/api";
import { useTranslation } from "react-i18next";

export default function OrderDetails() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      try {
        const response = await orderAPI.getById(orderId);
        setOrder(response.data || response);
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  useEffect(() => {
    const tabs = () => {
      document.querySelectorAll(".widget-tabs").forEach((widgetTab) => {
        const titles = widgetTab.querySelectorAll(
          ".widget-menu-tab .item-title"
        );

        titles.forEach((title, index) => {
          title.addEventListener("click", () => {
            titles.forEach((item) => item.classList.remove("active"));
            title.classList.add("active");

            const contentItems = widgetTab.querySelectorAll(
              ".widget-content-tab > *"
            );
            contentItems.forEach((content) =>
              content.classList.remove("active")
            );

            const contentActive = contentItems[index];
            contentActive.classList.add("active");
            contentActive.style.display = "block";
            contentActive.style.opacity = 0;
            setTimeout(() => (contentActive.style.opacity = 1), 0);

            contentItems.forEach((content, idx) => {
              if (idx !== index) {
                content.style.display = "none";
              }
            });
          });
        });
      });
    };

    if (!loading && order) {
      tabs();
    }
  }, [loading, order]);

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="wd-form-order">
      <div className="order-head">
        <div className="content">
          <div className="badge">{order.status}</div>
          <h6 className="mt-8 fw-5">Order #{order.id}</h6>
        </div>
      </div>
      <div className="tf-grid-layout md-col-2 gap-15">
        <div className="item">
          <div className="text-2 text_black-2">Date</div>
          <div className="text-2 mt_4 fw-6">
            {new Date(order.created_at).toLocaleString()}
          </div>
        </div>
        <div className="item">
          <div className="text-2 text_black-2">Payment Method</div>
          <div className="text-2 mt_4 fw-6">{order.payment_method}</div>
        </div>
        <div className="item">
          <div className="text-2 text_black-2">Total</div>
          <div className="text-2 mt_4 fw-6">${order.total_price}</div>
        </div>
        <div className="item">
          <div className="text-2 text_black-2">Address</div>
          <div className="text-2 mt_4 fw-6">
            {order.shipping_address?.address}, {order.shipping_address?.city},{" "}
            {order.shipping_address?.country}
          </div>
        </div>
      </div>
      <div className="widget-tabs style-has-border widget-order-tab">
        <ul className="widget-menu-tab">
          <li className="item-title active">
            <span className="inner">Item Details</span>
          </li>
          <li className="item-title">
            <span className="inner">Order Summary</span>
          </li>
        </ul>
        <div className="widget-content-tab">
          <div className="widget-content-inner active">
            {order.items?.map((item, index) => (
              <div key={index} className="order-head mb-3">
                <figure className="img-product">
                  <Image
                    alt="product"
                    src={item.product?.img_src || "/images/products/brown.jpg"}
                    width="100"
                    height="100"
                    style={{ objectFit: "cover" }}
                  />
                </figure>
                <div className="content">
                  <div className="text-2 fw-6">
                    {item.product?.title_en || item.product?.title || "Product"}
                  </div>
                  <div className="mt_4">
                    <span className="fw-6">Price :</span> ${item.price}
                  </div>
                  <div className="mt_4">
                    <span className="fw-6">Quantity :</span> {item.quantity}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="widget-content-inner">
             <ul className="mt_20">
              <li>
                Order Number : <span className="fw-7">#{order.id}</span>
              </li>
              <li>
                Date : <span className="fw-7"> {new Date(order.created_at).toLocaleString()}</span>
              </li>
              <li>
                Total : <span className="fw-7">${order.total_price}</span>
              </li>
              <li>
                Payment Method :<span className="fw-7">{order.payment_method}</span>
              </li>
              {order.notes && (
                <li>
                  Note :<span className="fw-7">{order.notes}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
