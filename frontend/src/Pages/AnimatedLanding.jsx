import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const AnimatedLanding = () => {
  const navigate = useNavigate();
  const weatherBgRef = useRef(null);
  const rainContainerRef = useRef(null);
  const cloudContainerRef = useRef(null);
  const smokeContainerRef = useRef(null);
  const sunnyCloudsRef = useRef(null);
  const snowContainerRef = useRef(null);
  const sunRef = useRef(null);
  const lightningRef = useRef(null);
  const lightningCanvasRef = useRef(null);
  const weatherStatusRef = useRef(null);
  const animationFrameRef = useRef(null);
  const [currentStateIndex, setCurrentStateIndex] = useState(0);

  const weatherStates = [
    "sunny",
    "cloudy",
    "drizzle",
    "rainy",
    "stormy",
    "rainy",
    "drizzle",
    "cloudy",
    "snowfall",
  ];

  // Duration for each state in milliseconds
  const stateDurations = {
    sunny: 4500,
    cloudy: 4500,
    drizzle: 3500,
    rainy: 3500,
    stormy: 4500,
    snowfall: 4500,
  };

  useEffect(() => {
    const createRain = (intensity) => {
      if (!rainContainerRef.current) return;

      rainContainerRef.current.innerHTML = "";
      let dropCount;

      switch (intensity) {
        case "light":
          dropCount = 150;
          break;
        case "medium":
          dropCount = 300;
          break;
        case "heavy":
          dropCount = 500;
          break;
        default:
          dropCount = 300;
      }

      for (let i = 0; i < dropCount; i++) {
        const drop = document.createElement("div");
        drop.className = "raindrop";
        drop.style.left = Math.random() * 100 + "%";
        drop.style.animationDuration = Math.random() * 0.5 + 0.5 + "s";
        drop.style.animationDelay = Math.random() * 2 + "s";
        rainContainerRef.current.appendChild(drop);
      }
    };

    // Lightning Canvas Animation
    const startLightning = () => {
      const canvas = lightningCanvasRef.current;
      if (!canvas) return;

      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const ctx = canvas.getContext("2d");

      const drawLightningBolt = (startX, startY) => {
        // Flash effect
        ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let sx = startX;
        let sy = startY;
        let ex = sx + Math.floor(Math.random() * 30) - 15;
        let ey = sy + Math.floor(Math.random() * 30);

        const segments = Math.floor(Math.random() * canvas.height * 0.8);

        for (let i = 0; i < segments; i++) {
          ctx.beginPath();
          ctx.strokeStyle = "rgba(200, 220, 255, 0.9)";
          ctx.lineWidth = 3;
          ctx.shadowColor = "lightblue";
          ctx.shadowBlur = 15;
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Branch roots occasionally
          if (Math.random() < 0.05) {
            let branchX = ex;
            let branchY = ey;
            const branchSegments = Math.floor(Math.random() * 15);

            for (let j = 0; j < branchSegments; j++) {
              const nextBranchX = branchX + Math.floor(Math.random() * 50) - 25;
              const nextBranchY = branchY + Math.floor(Math.random() * 30);

              ctx.beginPath();
              ctx.strokeStyle = "rgba(180, 200, 255, 0.7)";
              ctx.lineWidth = 1.5;
              ctx.moveTo(branchX, branchY);
              ctx.lineTo(nextBranchX, nextBranchY);
              ctx.stroke();

              branchX = nextBranchX;
              branchY = nextBranchY;
            }
          }

          sx = ex;
          sy = ey;
          ex = sx + Math.floor(Math.random() * 30) - 15;
          ey = sy + Math.floor(Math.random() * 30);
        }
      };

      const animate = () => {
        // Clear canvas completely for transparency
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Random lightning strikes
        if (Math.random() < 0.03) {
          const startX = Math.random() * canvas.width;
          const startY = 100; // Start from below the top to merge with clouds
          drawLightningBolt(startX, startY);
        }

        animationFrameRef.current = requestAnimationFrame(animate);
      };

      animate();
    };

    const stopLightning = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      const canvas = lightningCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const flashLightning = () => {
      if (!lightningRef.current) return;

      lightningRef.current.classList.add("flash");
      setTimeout(() => {
        lightningRef.current.classList.remove("flash");
      }, 200);
    };

    const updateWeather = (state) => {
      if (!weatherBgRef.current || !weatherStatusRef.current) return;

      weatherBgRef.current.className = "weather-background " + state;
      weatherStatusRef.current.textContent =
        "Current: " + state.charAt(0).toUpperCase() + state.slice(1);

      switch (state) {
        case "rainy":
          createRain("medium");
          stopLightning();
          if (sunRef.current) sunRef.current.style.opacity = "0";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0.7";
          if (smokeContainerRef.current)
            smokeContainerRef.current.classList.remove("active");
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.remove("active");
          if (snowContainerRef.current)
            snowContainerRef.current.classList.remove("active");
          break;

        case "stormy":
          createRain("heavy");
          if (sunRef.current) sunRef.current.style.opacity = "0";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0.9";
          if (smokeContainerRef.current)
            smokeContainerRef.current.classList.remove("active");
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.remove("active");
          if (snowContainerRef.current)
            snowContainerRef.current.classList.remove("active");
          startLightning();
          const stormInterval = setInterval(() => {
            if (weatherBgRef.current?.className.includes("stormy")) {
              if (Math.random() > 0.7) flashLightning();
            } else {
              clearInterval(stormInterval);
            }
          }, 500);
          break;

        case "drizzle":
          createRain("light");
          stopLightning();
          if (sunRef.current) sunRef.current.style.opacity = "0";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0.6";
          if (smokeContainerRef.current)
            smokeContainerRef.current.classList.remove("active");
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.remove("active");
          if (snowContainerRef.current)
            snowContainerRef.current.classList.remove("active");
          break;

        case "cloudy":
          if (rainContainerRef.current) rainContainerRef.current.innerHTML = "";
          stopLightning();
          if (sunRef.current) sunRef.current.style.opacity = "0";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0.8";
          if (smokeContainerRef.current) {
            smokeContainerRef.current.classList.add("active");
            console.log("Smoke effect activated for cloudy weather");
          }
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.remove("active");
          if (snowContainerRef.current)
            snowContainerRef.current.classList.remove("active");
          break;

        case "sunny":
          if (rainContainerRef.current) rainContainerRef.current.innerHTML = "";
          stopLightning();
          if (sunRef.current) sunRef.current.style.opacity = "1";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0";
          if (smokeContainerRef.current)
            smokeContainerRef.current.classList.remove("active");
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.add("active");
          if (snowContainerRef.current)
            snowContainerRef.current.classList.remove("active");
          break;

        case "snowfall":
          if (rainContainerRef.current) rainContainerRef.current.innerHTML = "";
          stopLightning();
          if (sunRef.current) sunRef.current.style.opacity = "0";
          if (cloudContainerRef.current)
            cloudContainerRef.current.style.opacity = "0";
          if (smokeContainerRef.current)
            smokeContainerRef.current.classList.remove("active");
          if (sunnyCloudsRef.current)
            sunnyCloudsRef.current.classList.remove("active");
          if (snowContainerRef.current) {
            snowContainerRef.current.classList.add("active");
            console.log("Snow effect activated for snowfall weather");
          }
          break;
      }
    };

    // Initialize
    updateWeather("sunny");

    // Weather cycle with dynamic durations
    let currentTimeout;
    const scheduleNext = (index) => {
      const currentState = weatherStates[index];
      const duration = stateDurations[currentState];

      currentTimeout = setTimeout(() => {
        setCurrentStateIndex((prev) => {
          const newIndex = (prev + 1) % weatherStates.length;
          updateWeather(weatherStates[newIndex]);
          scheduleNext(newIndex);
          return newIndex;
        });
      }, duration);
    };

    scheduleNext(0);

    return () => {
      if (currentTimeout) clearTimeout(currentTimeout);
      stopLightning();
    };
  }, []);

  return (
    <>
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        @import url('https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@400;700&family=Ubuntu:wght@300;400;500;700&display=swap');

        .animated-landing-container {
          font-family: 'Mountains of Christmas', 'Ubuntu', cursive, sans-serif;
          overflow-x: hidden;
          background: #0a0e27;
          color: #fff;
          min-height: 100vh;
          position: relative;
        }

        .weather-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          transition: background 2s ease;
        }

        .weather-background.rainy {
          background: linear-gradient(180deg, #1a1f3a 0%, #2a2f4a 100%);
        }

        .weather-background.stormy {
          background: linear-gradient(180deg, #0f1420 0%, #1f2430 100%);
        }

        .weather-background.drizzle {
          background: linear-gradient(180deg, #242938 0%, #343948 100%);
        }

        .weather-background.cloudy {
          background: linear-gradient(180deg, #2d3250 0%, #3d4260 100%);
        }

        .weather-background.sunny {
          background: linear-gradient(180deg, #87ceeb 0%, #e0f6ff 100%);
        }

        .weather-background.snowfall {
          background: linear-gradient(180deg, #1a2333 30%, #667788 100%);
        }

        .rain-container, .cloud-container, .sun-container {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .raindrop {
          position: absolute;
          width: 2px;
          height: 20px;
          background: linear-gradient(180deg, rgba(174, 194, 224, 0.8) 0%, rgba(174, 194, 224, 0) 100%);
          animation: fall linear infinite;
        }

        @keyframes fall {
          to {
            transform: translateY(100vh);
          }
        }

        /* Parallax Cloud Animations */
        .cloud-container {
          opacity: 0.6;
          pointer-events: none;
          transition: opacity 2s ease;
        }

        .clouds-1,
        .clouds-2,
        .clouds-3 {
          background-repeat: repeat-x;
          position: absolute;
          top: 0;
          right: 0;
          left: 0;
          height: 500px;
          background-size: auto 100%;
        }

        @keyframes clouds-loop-1 {
          to { background-position: -1000px 0; }
        }

        @keyframes clouds-loop-2 {
          to { background-position: -1000px 0; }
        }

        @keyframes clouds-loop-3 {
          to { background-position: -1579px 0; }
        }

        .clouds-1 {
          background-image: url('https://s.cdpn.io/15514/clouds_2.png');
          animation: clouds-loop-1 50s infinite linear;
        }

        .clouds-2 {
          background-image: url('https://s.cdpn.io/15514/clouds_1.png');
          animation: clouds-loop-2 40s infinite linear;
        }

        .clouds-3 {
          background-image: url('https://s.cdpn.io/15514/clouds_3.png');
          animation: clouds-loop-3 45s infinite linear;
        }

        /* Atmospheric Smoke/Cloud Effect for Cloudy Weather */
        .smoke-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          opacity: 0;
          transition: opacity 2.5s ease;
          z-index: 3;
        }

        .smoke-box {
          position: absolute;
          top: -10%;
          left: -10%;
          transform: translate3d(0, 0, 0) rotate(0.01deg);
          width: 120%;
          height: 120%;
          background: url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/537051/smoke-min.png') center center no-repeat;
          background-size: cover;
          opacity: 1;
          filter: brightness(0.8) contrast(1.2);
          animation: smokebg 60s infinite alternate;
        }

        @keyframes smokebg {
          0% {
            transform: translate3d(0, 0, 0) rotate(0.01deg);
          }
          25% {
            transform: translate3d(100px, 0, 0) rotate(0.01deg);
          }
          50% {
            transform: translate3d(75px, -25px, 0) rotate(0.01deg);
          }
          75% {
            transform: translate3d(45px, 30px, 0) rotate(0.01deg);
          }
          100% {
            transform: translate3d(25px, -15px, 0) rotate(0.01deg);
          }
        }

        .smoke-container.active {
          opacity: 0.8;
        }

        /* Animated Clouds for Sunny Weather */
        .sunny-clouds-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          opacity: 0;
          visibility: hidden;
          transition: opacity 2s ease, visibility 2s ease;
          z-index: 2;
        }

        .sunny-clouds-container.active {
          opacity: 1;
          visibility: visible;
        }

        .cloud {
          position: relative;
          margin: 33px 0 0 0;
          width: 54px;
          height: 5px;
          background: #f7e7eb;
          border-radius: 10px;
          animation: clouds 60s infinite linear;
        }

        .cloud.tiny {
          transform: scale(0.5);
        }

        .cloud.small {
          transform: scale(1);
        }

        .cloud.normal {
          transform: scale(2);
        }

        .cloud.large {
          transform: scale(4);
        }

        .cloud div {
          position: absolute;
          border-radius: 50%;
          width: 12px;
          height: 12px;
          left: -3px;
          bottom: 0;
          background: #fafbf0;
          z-index: 10;
          box-shadow: inset -2px -3px 0 0 #f7e7eb;
        }

        .cloud div:nth-child(1) {
        }

        .cloud div:nth-child(2) {
          transform: scale(1.6, 1.6);
          margin: 0 0 4px 13px;
          z-index: 9;
        }

        .cloud div:nth-child(3) {
          transform: scale(2.4, 2.4);
          margin: 0 0 9px 32px;
          z-index: 8;
        }

        .cloud div:nth-child(4) {
          transform: scale(1.3, 1.3);
          margin: 0 0 2px 50px;
          z-index: 7;
        }

        @keyframes clouds {
          0% {
            left: -100%;
          }
          100% {
            left: 120%;
          }
        }

        .cloud-1 {
          animation-duration: 263s;
          margin-left: 20%;
        }

        .cloud-2 {
          animation-duration: 99s;
          margin-left: 90%;
        }

        .cloud-3 {
          animation-duration: 142s;
          margin-left: 50%;
        }

        .cloud-4 {
          animation-duration: 152s;
          margin-left: 43%;
        }

        .cloud-5 {
          animation-duration: 215s;
          margin-left: 83%;
        }

        .cloud-6 {
          animation-duration: 139s;
          margin-left: 73%;
        }

        .cloud-7 {
          animation-duration: 109s;
          margin-left: 69%;
        }

        .cloud-8 {
          animation-duration: 121s;
          margin-left: 100%;
        }

        .cloud-9 {
          animation-duration: 101s;
          margin-left: 10%;
        }

        .cloud-10 {
          animation-duration: 126s;
          margin-left: 14%;
        }

        .cloud-11 {
          animation-duration: 96s;
          margin-left: 73%;
        }

        .cloud-12 {
          animation-duration: 83s;
          margin-left: 51%;
        }

        /* Snowfall Animation */
        .snow-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          opacity: 0;
          visibility: hidden;
          transition: opacity 2s ease, visibility 2s ease;
          z-index: 10;
        }

        .snow-container.active {
          opacity: 1 !important;
          visibility: visible !important;
        }

        .snow, .snow:before, .snow:after {
          position: absolute;
          top: -600px;
          left: 0;
          bottom: 0;
          right: 0;
          background-image: 
            radial-gradient(4px 4px at 23px 45px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 112px 98px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 311px 123px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 498px 71px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 189px 312px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 401px 267px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 289px 489px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 67px 421px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 534px 356px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 178px 201px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 423px 512px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 256px 87px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 89px 543px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 367px 178px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 145px 398px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 512px 234px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 234px 467px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 456px 89px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 78px 289px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 321px 523px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 156px 134px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 423px 345px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 289px 234px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 134px 467px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 556px 178px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 45px 389px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 378px 456px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 201px 312px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 467px 145px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 334px 267px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 98px 534px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 489px 412px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 223px 189px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 512px 298px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 167px 445px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 445px 523px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0)),
            radial-gradient(6px 6px at 312px 156px, rgba(255,255,255,0.6) 50%, rgba(0,0,0,0)),
            radial-gradient(4px 4px at 89px 267px, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0)),
            radial-gradient(5px 5px at 534px 489px, rgba(255,255,255,0.7) 50%, rgba(0,0,0,0)),
            radial-gradient(3px 3px at 245px 378px, rgba(255,255,255,0.9) 50%, rgba(0,0,0,0));
          background-size: 600px 600px;
          animation: snow 3s linear infinite;
          content: "";
        }

        .snow:after {
          margin-left: -200px;
          opacity: 0.4;
          animation-duration: 6s;
          animation-direction: reverse;
          filter: blur(3px);
        }

        .snow:before {
          animation-duration: 9s;
          animation-direction: reverse;
          margin-left: -300px;
          opacity: 0.65;
          filter: blur(1.5px);
        }

        @keyframes snow {
          to {
            transform: translateY(600px);
          }
        }

        .sun {
          position: absolute;
          top: 15%;
          right: 15%;
          border-radius: 50%;
          width: 150px;
          height: 150px;
          background: radial-gradient(circle, #ffeb3b 0%, #ffd700 40%, #ff8c00 100%);
          box-shadow: 
            0 0 40px 15px rgba(255, 235, 59, 0.9),
            0 0 80px 25px rgba(255, 215, 0, 0.7),
            0 0 120px 35px rgba(255, 200, 0, 0.5),
            0 0 160px 45px rgba(255, 180, 0, 0.3),
            0 0 30px 10px rgba(255, 235, 59, 0.95) inset;
          opacity: 0;
          transition: opacity 2s ease;
          filter: brightness(1.2);
        }

        .lightning {
          position: absolute;
          width: 100%;
          height: 100%;
          opacity: 0;
          background: rgba(255, 255, 255, 0.9);
          pointer-events: none;
        }

        .lightning.flash {
          animation: flash 0.2s ease-out;
        }

        @keyframes flash {
          0%, 100% { opacity: 0; }
          50% { opacity: 0.8; }
        }

        .lightning-canvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 2;
          mix-blend-mode: screen;
        }

        .content {
          position: relative;
          z-index: 2;
          min-height: 100vh;
        }

        .hero {
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 2rem;
        }

        .hero h1 {
          font-size: clamp(3rem, 8vw, 7rem);
          font-weight: 800;
          color: #1a1a2e;
          margin-bottom: 1.5rem;
          animation: fadeInUp 1s ease-out;
          letter-spacing: -0.02em;
          text-shadow: 
            0 0 60px rgba(255, 255, 255, 0.9),
            0 0 120px rgba(255, 255, 255, 0.7),
            0 0 180px rgba(255, 255, 255, 0.5),
            0 0 40px rgba(200, 220, 255, 0.8),
            0 4px 20px rgba(255, 255, 255, 0.6);
          filter: drop-shadow(0 0 30px rgba(255, 255, 255, 0.8));
        }

        .hero p {
          font-size: clamp(1.2rem, 2.5vw, 1.8rem);
          color: #2a2a3e;
          max-width: 700px;
          margin-bottom: 3rem;
          animation: fadeInUp 1s ease-out 0.2s both;
          line-height: 1.6;
          text-shadow: 
            0 0 40px rgba(255, 255, 255, 0.8),
            0 0 80px rgba(255, 255, 255, 0.6),
            0 0 20px rgba(220, 230, 255, 0.7),
            0 2px 15px rgba(255, 255, 255, 0.5);
          font-weight: 500;
        }

        .cta-button {
          padding: 1.2rem 3rem;
          font-size: 1.2rem;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          animation: fadeInUp 1s ease-out 0.4s both;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }

        .cta-button:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.6);
        }

        .weather-status {
          position: fixed;
          top: 2rem;
          right: 2rem;
          background: rgba(0, 0, 0, 0.3);
          padding: 0.8rem 1.5rem;
          border-radius: 25px;
          backdrop-filter: blur(10px);
          font-weight: 500;
          z-index: 10;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Features Section Styles */
        .features-section {
          position: relative;
          z-index: 2;
          padding: 4rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .section-title {
          font-size: clamp(2.5rem, 5vw, 4rem);
          font-weight: 800;
          text-align: center;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.02em;
        }

        .section-subtitle {
          text-align: center;
          font-size: clamp(1rem, 2vw, 1.3rem);
          color: rgba(255, 255, 255, 0.7);
          max-width: 600px;
          margin: 0 auto 4rem;
          line-height: 1.6;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 2rem;
          margin-bottom: 4rem;
        }

        .feature-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 2.5rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(50px);
          animation: slideInUp 0.8s ease-out forwards;
        }

        .feature-card:nth-child(1) { animation-delay: 0.1s; }
        .feature-card:nth-child(2) { animation-delay: 0.2s; }
        .feature-card:nth-child(3) { animation-delay: 0.3s; }
        .feature-card:nth-child(4) { animation-delay: 0.4s; }
        .feature-card:nth-child(5) { animation-delay: 0.5s; }
        .feature-card:nth-child(6) { animation-delay: 0.6s; }

        @keyframes slideInUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .feature-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .feature-card:hover::before {
          opacity: 1;
        }

        .feature-card:hover {
          transform: translateY(-10px) scale(1.02);
          border-color: rgba(102, 126, 234, 0.5);
          box-shadow: 0 20px 60px rgba(102, 126, 234, 0.3);
        }

        .feature-icon {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
          transition: all 0.3s ease;
        }

        .feature-card:hover .feature-icon {
          transform: rotateY(360deg) scale(1.1);
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.6);
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #fff;
          position: relative;
        }

        .feature-description {
          font-size: 1rem;
          line-height: 1.7;
          color: rgba(255, 255, 255, 0.7);
          position: relative;
        }

        .stats-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          margin: 4rem 0;
          padding: 3rem 2rem;
          background: rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .stat-item {
          text-align: center;
          padding: 1.5rem;
          opacity: 0;
          animation: fadeInScale 0.8s ease-out forwards;
        }

        .stat-item:nth-child(1) { animation-delay: 0.2s; }
        .stat-item:nth-child(2) { animation-delay: 0.4s; }
        .stat-item:nth-child(3) { animation-delay: 0.6s; }
        .stat-item:nth-child(4) { animation-delay: 0.8s; }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .stat-number {
          font-size: clamp(2.5rem, 4vw, 3.5rem);
          font-weight: 800;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
        }

        .cta-section {
          text-align: center;
          padding: 4rem 2rem;
          margin: 4rem 0;
        }

        .cta-section h2 {
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 800;
          margin-bottom: 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .cta-section p {
          font-size: 1.2rem;
          color: rgba(255, 255, 255, 0.7);
          max-width: 600px;
          margin: 0 auto 2rem;
        }

        @media (max-width: 768px) {
          .features-grid {
            grid-template-columns: 1fr;
          }
          
          .stats-section {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="animated-landing-container">
        <div ref={weatherBgRef} className="weather-background sunny">
          <div ref={rainContainerRef} className="rain-container"></div>
          <div ref={cloudContainerRef} className="cloud-container">
            <div className="clouds-1"></div>
            <div className="clouds-2"></div>
            <div className="clouds-3"></div>
          </div>
          <div ref={smokeContainerRef} className="smoke-container">
            <div className="smoke-box"></div>
          </div>
          <div ref={sunnyCloudsRef} className="sunny-clouds-container">
            <div className="cloud large cloud-1">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud normal cloud-2">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud small cloud-3">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud tiny cloud-4">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud large cloud-5">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud normal cloud-6">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud small cloud-7">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud tiny cloud-8">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud small cloud-9">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud normal cloud-10">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud tiny cloud-11">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <div className="cloud small cloud-12">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
          </div>
          <div ref={snowContainerRef} className="snow-container">
            <div className="snow"></div>
          </div>
          <canvas
            ref={lightningCanvasRef}
            className="lightning-canvas"
          ></canvas>
          <div ref={sunRef} className="sun"></div>
          <div ref={lightningRef} className="lightning"></div>
        </div>

        <div className="content">
          <div className="hero">
            <h1>Sage</h1>
            <p>
              Next Generation Weather Prediction powered by AI and advanced
              analytics
            </p>
            <button className="cta-button" onClick={() => navigate("/")}>
              Get Started
            </button>
          </div>

          {/* Features Section */}
          <section className="features-section">
            <h2 className="section-title">Powerful Features</h2>
            <p className="section-subtitle">
              Experience the future of weather prediction with our cutting-edge
              technology
            </p>

            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🤖</div>
                <h3 className="feature-title">AI-Powered Predictions</h3>
                <p className="feature-description">
                  Advanced machine learning algorithms analyze historical
                  weather data to provide accurate forecasts tailored to your
                  activities.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3 className="feature-title">Personalized Insights</h3>
                <p className="feature-description">
                  Customize your weather preferences and receive recommendations
                  based on your specific needs and comfort levels.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3 className="feature-title">Detailed Analytics</h3>
                <p className="feature-description">
                  Visualize weather patterns with interactive charts and graphs
                  powered by NASA POWER data for comprehensive analysis.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🌍</div>
                <h3 className="feature-title">Global Coverage</h3>
                <p className="feature-description">
                  Access weather predictions for any location worldwide with
                  high precision geographical data and satellite imagery.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h3 className="feature-title">Real-Time Updates</h3>
                <p className="feature-description">
                  Get instant weather updates and alerts to help you plan your
                  activities with confidence and stay prepared.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🔮</div>
                <h3 className="feature-title">Smart Recommendations</h3>
                <p className="feature-description">
                  Receive intelligent activity suggestions based on predicted
                  weather conditions and your personal preferences.
                </p>
              </div>
            </div>

            {/* Stats Section */}
            <div className="stats-section">
              <div className="stat-item">
                <div className="stat-number">99.9%</div>
                <div className="stat-label">Accuracy Rate</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">45+</div>
                <div className="stat-label">Years of Data</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">50M+</div>
                <div className="stat-label">Predictions Made</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Availability</div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="cta-section">
            <h2>Ready to Experience the Future?</h2>
            <p>
              Join thousands of users who trust WeatherFlow for their daily
              weather insights
            </p>
            <button className="cta-button" onClick={() => navigate("/")}>
              Start Your Journey
            </button>
          </section>
        </div>
      </div>
    </>
  );
};

export default AnimatedLanding;
