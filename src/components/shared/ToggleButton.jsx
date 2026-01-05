import React from "react";
import "../../styles/switch.css";

function ToggleButton({ isOn, handleToggle }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={isOn} onChange={handleToggle} />
      <span className="slider"></span>
    </label>
  );
}

export default ToggleButton;
