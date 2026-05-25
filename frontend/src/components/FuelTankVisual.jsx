import React from 'react';

export default function FuelTankVisual({ currentFuel, fuelCapacity }) {
  const percentage = Math.round((currentFuel / fuelCapacity) * 100);

  // Dynamic colors based on capacity thresholds
  let fuelColor = 'hsl(var(--color-emerald))';
  let glowColor = 'hsla(var(--color-emerald), 0.4)';

  if (percentage < 15) {
    fuelColor = 'hsl(var(--color-crimson))';
    glowColor = 'hsla(var(--color-crimson), 0.6)';
  } else if (percentage < 45) {
    fuelColor = 'hsl(var(--color-amber))';
    glowColor = 'hsla(var(--color-amber), 0.4)';
  }

  return (
    <div className="fuel-tank-container">
      <div className="fuel-tank-outer">
        <div className="fuel-tank-cap"></div>
        
        {/* Animated Liquid Wave */}
        <div
          className="fuel-tank-liquid"
          style={{
            height: `${percentage}%`,
            backgroundColor: fuelColor,
            boxShadow: `0 0 30px ${glowColor}`,
          }}
        >
          {percentage > 5 && <div className="fuel-tank-wave"></div>}
          {percentage > 5 && <div className="fuel-tank-wave-secondary"></div>}
        </div>

        {/* Big percentage indicator in center */}
        <div className="fuel-percentage-overlay">
          {percentage}%
        </div>
      </div>

      <div className="fuel-indicator-text">
        <div className="fuel-indicator-val" style={{ color: fuelColor }}>
          {currentFuel.toFixed(1)} Liters
        </div>
        <div className="fuel-indicator-capacity">
          of {fuelCapacity}L Capacity
        </div>
      </div>
    </div>
  );
}
