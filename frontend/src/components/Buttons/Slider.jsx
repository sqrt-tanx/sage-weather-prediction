import React, { useCallback, useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";

const MultiRangeSlider = ({ min, max, onChange }) => {
  const [minVal, setMinVal] = useState(min);
  const [maxVal, setMaxVal] = useState(max);
  const minValRef = useRef(min);
  const maxValRef = useRef(max);
  const range = useRef(null);

  // Convert to percentage
  const getPercent = useCallback(
    (value) => Math.round(((value - min) / (max - min)) * 100),
    [min, max]
  );

  // Set width of the range to decrease from the left side
  useEffect(() => {
    const minPercent = getPercent(minVal);
    const maxPercent = getPercent(maxValRef.current);

    if (range.current) {
      range.current.style.left = `${minPercent}%`;
      range.current.style.width = `${maxPercent - minPercent}%`;
    }
  }, [minVal, getPercent]);

  // Set width of the range to decrease from the right side
  useEffect(() => {
    const minPercent = getPercent(minValRef.current);
    const maxPercent = getPercent(maxVal);

    if (range.current) {
      range.current.style.width = `${maxPercent - minPercent}%`;
    }
  }, [maxVal, getPercent]);

  // Get min and max values when their state changes
  useEffect(() => {
    onChange({ min: minVal, max: maxVal });
  }, [minVal, maxVal, onChange]);

  return (
    <>
      {/* All styling is self-contained in this component */}
      <style>{`
        .mrs-container {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px 0;
        }
        
        .mrs-slider {
          position: relative;
          width: 100%; /* Changed from 200px to be responsive */
        }
        
        .mrs-slider__track,
        .mrs-slider__range,
        .mrs-slider__left-value,
        .mrs-slider__right-value {
          position: absolute;
        }
        
        .mrs-slider__track,
        .mrs-slider__range {
          border-radius: 3px;
          height: 5px;
        }
        
        .mrs-slider__track {
          background-color: #ced4da;
          width: 100%;
          z-index: 1;
        }
        
        .mrs-slider__range {
          background-color: #3b82f6; /* Changed to a blue color */
          z-index: 2;
        }
        
        .mrs-slider__left-value,
        .mrs-slider__right-value {
          color: #333;
          font-size: 12px;
          margin-top: 15px;
        }
        
        .mrs-slider__left-value {
          left: -4px;
        }
        
        .mrs-slider__right-value {
          right: -4px;
        }
        
        /* Removing the default appearance */
        .mrs-thumb,
        .mrs-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          -webkit-tap-highlight-color: transparent;
        }
        
        .mrs-thumb {
          pointer-events: none;
          position: absolute;
          height: 0;
          width: 100%; /* Changed from 200px */
          outline: none;
        }
        
        .mrs-thumb--left {
          z-index: 3;
        }
        
        .mrs-thumb--right {
          z-index: 4;
        }
        
        /* For Chrome browsers */
        .mrs-thumb::-webkit-slider-thumb {
          background-color: #f1f5f7;
          border: none;
          border-radius: 50%;
          box-shadow: 0 0 1px 1px #ced4da;
          cursor: pointer;
          height: 18px;
          width: 18px;
          margin-top: 4px;
          pointer-events: all;
          position: relative;
        }
        
        /* For Firefox browsers */
        .mrs-thumb::-moz-range-thumb {
          background-color: #f1f5f7;
          border: none;
          border-radius: 50%;
          box-shadow: 0 0 1px 1px #ced4da;
          cursor: pointer;
          height: 18px;
          width: 18px;
          margin-top: 4px;
          pointer-events: all;
          position: relative;
        }      
      `}</style>
      <div className="mrs-container">
        <input
          type="range"
          min={min}
          max={max}
          value={minVal}
          onChange={(event) => {
            const value = Math.min(Number(event.target.value), maxVal - 1);
            setMinVal(value);
            minValRef.current = value;
          }}
          className="mrs-thumb mrs-thumb--left"
          style={{ zIndex: minVal > max - 100 ? "5" : "3" }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={maxVal}
          onChange={(event) => {
            const value = Math.max(Number(event.target.value), minVal + 1);
            setMaxVal(value);
            maxValRef.current = value;
          }}
          className="mrs-thumb mrs-thumb--right"
        />

        <div className="mrs-slider">
          <div className="mrs-slider__track" />
          <div ref={range} className="mrs-slider__range" />
          <div className="mrs-slider__left-value">{minVal}°C</div>
          <div className="mrs-slider__right-value">{maxVal}°C</div>
        </div>
      </div>
    </>
  );
};

MultiRangeSlider.propTypes = {
  min: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired
};

export default MultiRangeSlider;
