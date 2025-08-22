import React from "react";

export default function Card({ title, image, onClick, subtitle }) {
  return (
    <div className="card" onClick={onClick}>
      {image && <img src={image} alt={title} />}
      <div className="card-body">
        <div className="card-title">{title}</div>
        {subtitle && <div className="card-sub">{subtitle}</div>}
      </div>
    </div>
  );
}
