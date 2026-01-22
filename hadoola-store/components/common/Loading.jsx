"use client";

import React from "react";

/**
 * Loading component with multiple variants
 * Use this for consistent loading states across the app
 */
export default function Loading({ 
  size = "medium", 
  variant = "spinner",
  text = "",
  fullScreen = false,
  overlay = false 
}) {
  const sizeClasses = {
    small: "loading-sm",
    medium: "loading-md",
    large: "loading-lg",
  };

  const content = (
    <div className={`loading-container ${sizeClasses[size]} ${fullScreen ? "full-screen" : ""}`}>
      {variant === "spinner" && (
        <div className="spinner">
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
          <div className="spinner-blade"></div>
        </div>
      )}
      
      {variant === "dots" && (
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}

      {variant === "skeleton" && (
        <div className="skeleton-loader">
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
        </div>
      )}

      {text && <p className="loading-text">{text}</p>}

      <style jsx>{`
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        
        .loading-container.full-screen {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.9);
          z-index: 9999;
        }

        /* Spinner variant */
        .spinner {
          position: relative;
          width: 40px;
          height: 40px;
        }
        
        .loading-sm .spinner {
          width: 24px;
          height: 24px;
        }
        
        .loading-lg .spinner {
          width: 56px;
          height: 56px;
        }

        .spinner-blade {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 3px;
          height: 10px;
          margin-left: -1.5px;
          margin-top: -5px;
          border-radius: 2px;
          background-color: #333;
          animation: spinner-fade 1s linear infinite;
          transform-origin: center bottom;
        }

        .spinner-blade:nth-child(1) { transform: rotate(0deg) translateY(-8px); animation-delay: 0s; }
        .spinner-blade:nth-child(2) { transform: rotate(45deg) translateY(-8px); animation-delay: 0.125s; }
        .spinner-blade:nth-child(3) { transform: rotate(90deg) translateY(-8px); animation-delay: 0.25s; }
        .spinner-blade:nth-child(4) { transform: rotate(135deg) translateY(-8px); animation-delay: 0.375s; }
        .spinner-blade:nth-child(5) { transform: rotate(180deg) translateY(-8px); animation-delay: 0.5s; }
        .spinner-blade:nth-child(6) { transform: rotate(225deg) translateY(-8px); animation-delay: 0.625s; }
        .spinner-blade:nth-child(7) { transform: rotate(270deg) translateY(-8px); animation-delay: 0.75s; }
        .spinner-blade:nth-child(8) { transform: rotate(315deg) translateY(-8px); animation-delay: 0.875s; }

        @keyframes spinner-fade {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }

        /* Dots variant */
        .loading-dots {
          display: flex;
          gap: 8px;
        }

        .loading-dots span {
          width: 10px;
          height: 10px;
          background-color: #333;
          border-radius: 50%;
          animation: dots-bounce 1.4s infinite ease-in-out both;
        }

        .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
        .loading-dots span:nth-child(2) { animation-delay: -0.16s; }

        @keyframes dots-bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }

        /* Skeleton variant */
        .skeleton-loader {
          width: 100%;
          max-width: 200px;
        }

        .skeleton-line {
          height: 16px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: skeleton-shimmer 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 8px;
        }

        .skeleton-line.short {
          width: 60%;
        }

        @keyframes skeleton-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .loading-text {
          margin-top: 16px;
          color: #666;
          font-size: 14px;
        }
      `}</style>
    </div>
  );

  if (overlay) {
    return (
      <div className="loading-overlay">
        {content}
        <style jsx>{`
          .loading-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
          }
        `}</style>
      </div>
    );
  }

  return content;
}

/**
 * Skeleton loader for product cards
 */
export function ProductCardSkeleton() {
  return (
    <div className="product-card-skeleton">
      <div className="skeleton-image"></div>
      <div className="skeleton-content">
        <div className="skeleton-line title"></div>
        <div className="skeleton-line price"></div>
      </div>
      <style jsx>{`
        .product-card-skeleton {
          width: 100%;
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
        }
        .skeleton-image {
          width: 100%;
          padding-bottom: 120%;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        .skeleton-content {
          padding: 16px;
        }
        .skeleton-line {
          height: 14px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 8px;
        }
        .skeleton-line.title { width: 80%; }
        .skeleton-line.price { width: 40%; }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

/**
 * Skeleton loader for product list
 */
export function ProductListSkeleton({ count = 4 }) {
  return (
    <div className="row">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="col-xl-3 col-md-4 col-6">
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  );
}
