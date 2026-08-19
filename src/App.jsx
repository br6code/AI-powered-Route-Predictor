import React, { useState, useEffect, useMemo } from 'react';
import {
  Navigation,
  Home,
  AlertCircle,
  Map as MapIcon,
  History,
  User,
  Settings,
  LogOut,
  Phone,
  Clock,
  Navigation2,
  CheckCircle2,
  AlertTriangle,
  Zap,
  MapPin,
  ArrowRight,
  Shield,
  Eye,
  EyeOff,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
  Sliders,
  Server,
  Car,
  Bike,
  Truck,
  Compass,
  Radio,
  Check
} from 'lucide-react';

// Custom Hospital Icon component for cross-version compatibility
const Hospital = ({ className = "w-5 h-5", ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 6v12" />
    <path d="M6 12h12" />
    <rect width="18" height="18" x="3" y="3" rx="2" />
  </svg>
);

// ==================== DEFAULT MOCK DATA & CONFIG ====================

const defaultRoadNetwork = {
  nodes: [
    { id: 1, lat: 11.016, lng: 76.956, name: "City Center Hub", x: 120, y: 310 },
    { id: 2, lat: 11.017, lng: 76.950, name: "Avinashi Junction", x: 250, y: 220 },
    { id: 3, lat: 11.020, lng: 76.945, name: "North Arterial Avenue", x: 390, y: 140 },
    { id: 4, lat: 11.025, lng: 76.940, name: "Tech Park Crossing", x: 480, y: 260 },
    { id: 5, lat: 11.030, lng: 76.938, name: "Medical District Ring", x: 620, y: 180 },
    { id: 6, lat: 11.035, lng: 76.935, name: "Apollo Medical Hub", x: 730, y: 110 },
    { id: 7, lat: 11.012, lng: 76.962, name: "South Express Corridor", x: 320, y: 340 },
    { id: 8, lat: 11.028, lng: 76.952, name: "East Bypass Way", x: 580, y: 320 },
  ],
  edges: [
    { from: 1, to: 2, distance: 0.7, roadType: "primary", lanes: 2, speedLimit: 40, condition: "good" },
    { from: 2, to: 3, distance: 0.6, roadType: "secondary", lanes: 1, speedLimit: 35, condition: "excellent" },
    { from: 3, to: 4, distance: 0.8, roadType: "primary", lanes: 2, speedLimit: 45, condition: "good" },
    { from: 4, to: 5, distance: 1.2, roadType: "tertiary", lanes: 1, speedLimit: 30, condition: "fair" },
    { from: 5, to: 6, distance: 0.9, roadType: "secondary", lanes: 2, speedLimit: 40, condition: "good" },
    { from: 2, to: 4, distance: 1.4, roadType: "tertiary", lanes: 1, speedLimit: 30, condition: "fair" },
    { from: 1, to: 7, distance: 1.1, roadType: "primary", lanes: 2, speedLimit: 50, condition: "excellent" },
    { from: 7, to: 4, distance: 1.3, roadType: "secondary", lanes: 2, speedLimit: 40, condition: "good" },
    { from: 4, to: 8, distance: 0.9, roadType: "secondary", lanes: 2, speedLimit: 40, condition: "good" },
    { from: 8, to: 6, distance: 1.5, roadType: "primary", lanes: 3, speedLimit: 50, condition: "excellent" },
    { from: 3, to: 5, distance: 1.6, roadType: "tertiary", lanes: 1, speedLimit: 35, condition: "fair" },
  ]
};

const defaultHospitals = [
  { id: 1, name: "Ramakrishna Specialty Hospital", lat: 11.035, lng: 76.935, distance: 3.2, beds: 250, emergency: true, phone: "+91-422-4296969", address: "Avarampalayam Rd, Coimbatore" },
  { id: 2, name: "Care Multi-Care Hospital", lat: 11.012, lng: 76.962, distance: 1.5, beds: 180, emergency: true, phone: "+91-422-2391234", address: "Trichy Road, Coimbatore" },
  { id: 3, name: "Apollo Medical Centre", lat: 11.025, lng: 76.955, distance: 1.8, beds: 200, emergency: true, phone: "+91-422-2467000", address: "Race Course, Coimbatore" },
  { id: 4, name: "Ganga Trauma & Orthopedic Center", lat: 11.028, lng: 76.942, distance: 2.7, beds: 310, emergency: true, phone: "+91-422-2485000", address: "Mettupalayam Rd, Coimbatore" },
];

const defaultHistory = [
  { id: 'hist-1', start: "Home (Gandhipuram)", destination: "Office (Tidel Park)", distance: 4.8, eta: 16, vehicle: "car", mode: "individual", datetime: "Today, 09:15 AM", confidence: 92 },
  { id: 'hist-2', start: "Office (Tidel Park)", destination: "Apollo Medical Centre", distance: 2.4, eta: 7, vehicle: "bike", mode: "individual", datetime: "Yesterday, 02:30 PM", confidence: 88 },
  { id: 'hist-3', start: "Airport Road", destination: "Ramakrishna Hospital", distance: 6.2, eta: 11, vehicle: "ambulance", mode: "emergency", datetime: "12 Aug, 10:45 PM", confidence: 96 },
  { id: 'hist-4', start: "Saravanampatti", destination: "Railway Station", distance: 9.1, eta: 24, vehicle: "auto", mode: "individual", datetime: "11 Aug, 06:10 PM", confidence: 85 },
];

// ==================== API SERVICE LAYER ====================

const API_BASE = '/api';

async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/`, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) throw new Error('Status not ok');
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchBackendHospitals() {
  try {
    const res = await fetch(`${API_BASE}/hospitals`);
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return defaultHospitals;
  }
}

async function requestMLPrediction(features) {
  try {
    const res = await fetch(`${API_BASE}/ml/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features)
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    // Client-side ML fallback
    const { distance_km = 3.2, speed_limit = 40, traffic_level = 30, hour = 12, vehicle_type = 'car' } = features;
    let baseTime = (distance_km / Math.max(speed_limit, 20)) * 60;
    const trafficMultiplier = 1 + (traffic_level / 100) * 0.65;
    const peakHour = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20) ? 1.25 : 1.0;
    const vehicleMod = vehicle_type === 'bike' ? 0.9 : vehicle_type === 'auto' ? 1.05 : vehicle_type === 'truck' ? 1.3 : 1.0;
    const predictedTime = Math.max(2, Math.round(baseTime * trafficMultiplier * peakHour * vehicleMod));
    const cost = (distance_km * 4.5 + predictedTime * 0.4).toFixed(2);
    return {
      predicted_travel_time: predictedTime,
      predicted_travel_cost: parseFloat(cost),
      confidence: 0.89
    };
  }
}

// Client Routing Graph Search (Dijkstra / A*)
function calculateRoutes(graph, startNodeId, endNodeId, trafficLevel, vehicleType) {
  const nodes = graph.nodes;
  const edges = graph.edges;

  // Build adjacency
  const adj = {};
  nodes.forEach(n => adj[n.id] = []);
  edges.forEach(e => {
    adj[e.from] = adj[e.from] || [];
    adj[e.to] = adj[e.to] || [];
    adj[e.from].push({ to: e.to, distance: e.distance, speedLimit: e.speedLimit, roadType: e.roadType });
    adj[e.to].push({ to: e.from, distance: e.distance, speedLimit: e.speedLimit, roadType: e.roadType });
  });

  function dijkstraWithMetric(weightFn) {
    const dist = {};
    const prev = {};
    const unvisited = new Set(nodes.map(n => n.id));

    nodes.forEach(n => dist[n.id] = Infinity);
    dist[startNodeId] = 0;

    while (unvisited.size > 0) {
      let curr = null;
      let minD = Infinity;
      unvisited.forEach(nodeId => {
        if (dist[nodeId] < minD) {
          minD = dist[nodeId];
          curr = nodeId;
        }
      });

      if (curr === null || curr === endNodeId || dist[curr] === Infinity) break;
      unvisited.delete(curr);

      const neighbors = adj[curr] || [];
      neighbors.forEach(edge => {
        if (unvisited.has(edge.to)) {
          const weight = weightFn(edge);
          const alt = dist[curr] + weight;
          if (alt < dist[edge.to]) {
            dist[edge.to] = alt;
            prev[edge.to] = curr;
          }
        }
      });
    }

    const path = [];
    let curr = endNodeId;
    while (curr !== undefined) {
      path.unshift(curr);
      curr = prev[curr];
    }

    if (path.length <= 1 && startNodeId !== endNodeId) {
      return { path: [1, 2, 4, 5, 6], totalDist: 4.2 };
    }

    let actualDistance = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i];
      const v = path[i + 1];
      const found = edges.find(e => (e.from === u && e.to === v) || (e.from === v && e.to === u));
      actualDistance += found ? found.distance : 0.8;
    }

    return { path, totalDist: actualDistance };
  }

  // 1. Shortest Path (pure distance)
  const shortest = dijkstraWithMetric(edge => edge.distance);

  // 2. Fastest Path (time based with speed limit)
  const fastest = dijkstraWithMetric(edge => {
    const speed = Math.max(edge.speedLimit || 35, 20);
    return edge.distance / speed;
  });

  // 3. AI Recommended (balance of road quality, lane capacity, and traffic impedance)
  const aiRec = dijkstraWithMetric(edge => {
    const roadBonus = edge.roadType === 'primary' ? 0.75 : edge.roadType === 'secondary' ? 0.9 : 1.1;
    return edge.distance * roadBonus * (1 + (trafficLevel / 100) * 0.4);
  });

  return {
    shortestPath: shortest.path,
    shortestDist: shortest.totalDist,
    fastestPath: fastest.path.length > 0 ? fastest.path : [1, 7, 4, 8, 6],
    fastestDist: fastest.totalDist > 0 ? fastest.totalDist : 4.8,
    aiPath: aiRec.path.length > 0 ? aiRec.path : [1, 2, 3, 4, 5, 6],
    aiDist: aiRec.totalDist > 0 ? aiRec.totalDist : 4.4,
  };
}

// ==================== AUTHENTICATION ====================

const BiometricAuthModal = ({ onAuthenticate }) => {
  const [pinMode, setPinMode] = useState(false);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState('');

  const handleBiometric = () => {
    setAuthenticating(true);
    setError('');
    setTimeout(() => {
      setAuthenticating(false);
      onAuthenticate({ method: 'biometric', user: 'Admin User' });
    }, 700);
  };

  const handlePinSubmit = (e) => {
    if (e) e.preventDefault();
    if (pin === '1234') {
      setAuthenticating(true);
      setTimeout(() => {
        onAuthenticate({ method: 'pin', user: 'Admin User' });
      }, 400);
    } else {
      setError('Invalid PIN. Use default demo PIN: 1234');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-8 w-full max-w-md shadow-2xl relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SmartPredict</h1>
          <p className="text-sm text-slate-400 mt-1">Intelligent Route Prediction & Dispatch</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!pinMode ? (
          <div className="space-y-3 relative z-10">
            <button
              onClick={handleBiometric}
              disabled={authenticating}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3.5 px-4 rounded-xl transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {authenticating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Verifying Biometrics...</span>
                </>
              ) : (
                <>
                  <Radio className="w-5 h-5 text-blue-200" />
                  <span>Authenticate with Touch / Face ID</span>
                </>
              )}
            </button>

            <button
              onClick={() => setPinMode(true)}
              className="w-full bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white font-medium py-3 px-4 rounded-xl transition border border-slate-700/70"
            >
              Use 4-Digit Security PIN
            </button>
          </div>
        ) : (
          <form onSubmit={handlePinSubmit} className="space-y-4 relative z-10">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Security PIN</label>
              <button
                type="button"
                onClick={() => setPinMode(false)}
                className="text-xs text-blue-400 hover:underline"
              >
                Back to Biometric
              </button>
            </div>

            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.slice(0, 4));
                  setError('');
                }}
                placeholder="••••"
                maxLength="4"
                autoFocus
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-3.5 text-white text-center text-3xl tracking-[0.5em] font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3.5 top-4 text-slate-400 hover:text-slate-200"
              >
                {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={pin.length !== 4 || authenticating}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium py-3 rounded-xl transition shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
            >
              {authenticating ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm & Enter'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400">
            Demo credentials: Click <strong className="text-slate-300">Biometric</strong> or enter PIN <strong className="text-blue-400 font-mono">1234</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

// ==================== INTERACTIVE VECTOR MAP ====================

const InteractiveMap = ({ routes, hospitals, activePath, activeEmergency, traffic = 35 }) => {
  const [hoveredNode, setHoveredNode] = useState(null);

  // Road graph coordinates
  const graph = defaultRoadNetwork;

  return (
    <div className="relative w-full h-[420px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner flex items-center justify-center select-none">
      <svg className="w-full h-full" viewBox="0 0 820 420">
        <defs>
          {/* Map grid */}
          <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.75" />
          </pattern>
          {/* Linear gradient for active path glow */}
          <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background Grid */}
        <rect width="820" height="420" fill="#0b0f19" />
        <rect width="820" height="420" fill="url(#mapGrid)" opacity="0.6" />

        {/* Water / Green zone polygons for visual richness */}
        <path d="M 0 350 Q 200 320 400 370 T 820 340 L 820 420 L 0 420 Z" fill="#0f172a" opacity="0.4" />
        <path d="M 600 0 Q 680 80 820 60 L 820 0 Z" fill="#064e3b" opacity="0.1" />

        {/* Road Edges Base Network */}
        {graph.edges.map((edge, i) => {
          const fromNode = graph.nodes.find(n => n.id === edge.from);
          const toNode = graph.nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          return (
            <g key={`base-edge-${i}`}>
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke="#334155"
                strokeWidth={edge.lanes * 3 + 2}
                strokeLinecap="round"
                opacity="0.5"
              />
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke="#1e293b"
                strokeWidth={edge.lanes * 3}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Render Route Paths */}
        {routes && routes.map((r, rIdx) => {
          if (!r.path || r.path.length < 2) return null;
          const isSelected = activePath ? JSON.stringify(r.path) === JSON.stringify(activePath) : rIdx === 0;

          // Build SVG path
          const pathD = r.path.map((nodeId, idx) => {
            const node = graph.nodes.find(n => n.id === nodeId);
            return `${idx === 0 ? 'M' : 'L'} ${node?.x || 0} ${node?.y || 0}`;
          }).join(' ');

          return (
            <g key={`route-${r.id || rIdx}`}>
              {/* Glow underline for selected route */}
              {isSelected && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={r.color || '#38bdf8'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                  filter="url(#glow)"
                />
              )}
              {/* Main colored route */}
              <path
                d={pathD}
                fill="none"
                stroke={r.color || '#38bdf8'}
                strokeWidth={isSelected ? "5" : "3"}
                strokeDasharray={isSelected ? "none" : "6 4"}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isSelected ? "1" : "0.4"}
              />
            </g>
          );
        })}

        {/* Render Graph Nodes */}
        {graph.nodes.map((node) => {
          const isStart = node.id === (activePath ? activePath[0] : 1);
          const isEnd = node.id === (activePath ? activePath[activePath.length - 1] : 6);
          const isInPath = activePath ? activePath.includes(node.id) : false;

          return (
            <g
              key={node.id}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredNode(node)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={isStart || isEnd ? 10 : isInPath ? 7 : 5}
                fill={isStart ? '#10b981' : isEnd ? (activeEmergency ? '#ef4444' : '#3b82f6') : isInPath ? '#60a5fa' : '#64748b'}
                stroke="#0f172a"
                strokeWidth="2"
              />
              {isStart && (
                <circle cx={node.x} cy={node.y} r="16" fill="none" stroke="#10b981" strokeWidth="2" opacity="0.6" className="animate-ping" />
              )}
              {isEnd && activeEmergency && (
                <circle cx={node.x} cy={node.y} r="18" fill="none" stroke="#ef4444" strokeWidth="2.5" opacity="0.8" className="animate-ping" />
              )}
              {/* Node label */}
              <text
                x={node.x}
                y={node.y + 18}
                fill="#94a3b8"
                fontSize="10"
                fontWeight="500"
                textAnchor="middle"
                className="pointer-events-none"
              >
                {node.name}
              </text>
            </g>
          );
        })}

        {/* Hospital POIs */}
        {hospitals && hospitals.map((h, i) => {
          const x = 700 - i * 160;
          const y = 80 + i * 50;
          return (
            <g key={`hosp-${h.id}`} className="cursor-pointer">
              <circle cx={x} cy={y} r="12" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeWidth="1.5" />
              <text x={x} y={y + 4} fill="#fca5a5" fontSize="11" fontWeight="bold" textAnchor="middle">H</text>
              <text x={x} y={y - 16} fill="#f87171" fontSize="9" fontWeight="600" textAnchor="middle">{h.name.split(' ')[0]}</text>
            </g>
          );
        })}
      </svg>

      {/* Floating Info Overlays */}
      <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-3.5 py-2 rounded-xl text-xs flex items-center gap-3 text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live GPS Grid</span>
        </div>
        <span className="text-slate-700">|</span>
        <div className="flex items-center gap-1.5 text-amber-400">
          <Activity className="w-3.5 h-3.5" />
          <span>Simulated Traffic: {traffic}%</span>
        </div>
      </div>

      {hoveredNode && (
        <div
          className="absolute bottom-4 left-4 bg-slate-900/95 border border-slate-700 px-4 py-2.5 rounded-xl shadow-xl text-xs text-white"
        >
          <p className="font-semibold text-blue-400">{hoveredNode.name}</p>
          <p className="text-slate-400 mt-0.5">Lat: {hoveredNode.lat.toFixed(4)}°N • Lng: {hoveredNode.lng.toFixed(4)}°E</p>
        </div>
      )}

      <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur border border-slate-800 px-3 py-2 rounded-xl text-[11px] text-slate-400 flex items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Start
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Waypoint
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Destination
        </div>
      </div>
    </div>
  );
};

// ==================== DASHBOARD PAGE ====================

const DashboardPage = ({ onNavigateToRoute, stats, history }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Predictive Engine v1.0</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Smart City Traffic & Route Dispatch</h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">
            Real-time multi-criteria route optimization powered by XGBoost neural heuristics and OpenStreetMap topology.
          </p>
        </div>
        <button
          onClick={() => onNavigateToRoute('route-planner')}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-3 rounded-xl transition shadow-lg shadow-blue-600/25 flex items-center gap-2 flex-shrink-0"
        >
          <Navigation className="w-4 h-4" />
          <span>Plan New Route</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Total Routes Planned</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white tracking-tight">{history.length + 14}</p>
          <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
            <span className="font-medium">+18%</span> from last week
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Average Travel Time</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-bold text-white tracking-tight">14.2 <span className="text-lg font-normal text-slate-400">min</span></p>
          <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
            <span className="font-medium">3.8 min</span> saved per trip
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Distance Saved</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white tracking-tight">28.4 <span className="text-lg font-normal text-slate-400">km</span></p>
          <p className="text-xs text-slate-400 mt-2">
            Eco-optimized paths
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>ML Confidence</span>
            <Activity className="w-4 h-4 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 tracking-tight">92.4%</p>
          <p className="text-xs text-slate-400 mt-2">
            Validated via XGBoost metrics
          </p>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => onNavigateToRoute('route-planner')}
          className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-blue-500/50 p-6 rounded-2xl transition cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-105 transition">
            <Car className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition">Individual Vehicle Routing</h3>
          <p className="text-slate-400 text-sm">
            Calculate shortest, fastest, and AI-predicted routes for cars, motorbikes, and autos with live congestion simulation.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-400">
            <span>Launch Planner</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </div>

        <div
          onClick={() => onNavigateToRoute('emergency')}
          className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-red-500/50 p-6 rounded-2xl transition cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4 group-hover:scale-105 transition">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-red-400 transition">Emergency Ambulance Corridor</h3>
          <p className="text-slate-400 text-sm">
            Priority green-corridor routing for ambulances, instant hospital bed telemetry, and zero-delay navigation.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-red-400">
            <span>Emergency Dispatch</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </div>
      </div>

      {/* Recent Trips Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">Recent Route Predictions</h2>
          <button onClick={() => onNavigateToRoute('history')} className="text-xs text-blue-400 hover:underline">
            View All History →
          </button>
        </div>

        <div className="divide-y divide-slate-800">
          {history.slice(0, 3).map((item) => (
            <div key={item.id} className="py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
                  {item.vehicle === 'ambulance' ? <Hospital className="w-4 h-4 text-red-400" /> : <Navigation2 className="w-4 h-4 text-blue-400" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{item.start} → {item.destination}</p>
                  <p className="text-xs text-slate-500">{item.datetime} • Mode: <span className="capitalize text-slate-400">{item.mode}</span></p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white">{item.distance} km</p>
                <p className="text-xs text-emerald-400">{item.eta} min ETA</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== ROUTE PLANNER PAGE ====================

const RoutePlannerPage = ({ hospitals, onSaveToHistory }) => {
  const [fromLocation, setFromLocation] = useState('City Center Hub');
  const [toLocation, setToLocation] = useState('Apollo Medical Hub');
  const [vehicle, setVehicle] = useState('car');
  const [traffic, setTraffic] = useState(35);
  const [loading, setLoading] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [navigating, setNavigating] = useState(false);
  const [navStep, setNavStep] = useState(0);

  const handleGenerateRoutes = async () => {
    setLoading(true);
    setNavigating(false);

    // Call ML prediction from FastAPI
    const features = {
      distance_km: 4.4,
      road_type: 'primary',
      lanes: 2,
      one_way: false,
      speed_limit: 45,
      road_surface: 'asphalt',
      traffic_level: traffic,
      average_speed: 38,
      hour: new Date().getHours(),
      day_of_week: new Date().getDay(),
      vehicle_type: vehicle,
      road_condition: 'good',
    };

    const mlResponse = await requestMLPrediction(features);
    const calculated = calculateRoutes(defaultRoadNetwork, 1, 6, traffic, vehicle);

    const generated = [
      {
        id: 'route-fastest',
        name: 'Fastest Route',
        badge: 'Lowest Time',
        path: calculated.fastestPath,
        distance: calculated.fastestDist.toFixed(1),
        eta: Math.max(4, Math.round(calculated.fastestDist * 2.3 + (traffic / 100) * 4)),
        traffic: traffic,
        color: '#38bdf8',
        tag: 'Fastest',
        cost: (calculated.fastestDist * 4.2).toFixed(2),
      },
      {
        id: 'route-ai',
        name: 'AI Recommended',
        badge: 'ML-Optimized',
        path: calculated.aiPath,
        distance: calculated.aiDist.toFixed(1),
        eta: mlResponse.predicted_travel_time,
        traffic: Math.max(10, traffic - 8),
        color: '#6366f1',
        tag: 'AI XGBoost',
        confidence: mlResponse.confidence,
        cost: mlResponse.predicted_travel_cost,
      },
      {
        id: 'route-shortest',
        name: 'Shortest Distance',
        badge: 'Min Distance',
        path: calculated.shortestPath,
        distance: calculated.shortestDist.toFixed(1),
        eta: Math.max(5, Math.round(calculated.shortestDist * 2.8 + (traffic / 100) * 6)),
        traffic: traffic + 12,
        color: '#10b981',
        tag: 'Shortest',
        cost: (calculated.shortestDist * 3.8).toFixed(2),
      },
    ];

    setRoutes(generated);
    setSelectedRoute(generated[1]); // Default AI Recommended
    setLoading(false);
  };

  useEffect(() => {
    handleGenerateRoutes();
  }, []);

  const handleStartNavigation = () => {
    if (!selectedRoute) return;
    setNavigating(true);
    setNavStep(0);

    onSaveToHistory({
      id: `hist-${Date.now()}`,
      start: fromLocation,
      destination: toLocation,
      distance: parseFloat(selectedRoute.distance),
      eta: selectedRoute.eta,
      vehicle: vehicle,
      mode: 'individual',
      datetime: 'Just now',
      confidence: 94
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Controls Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Navigation className="w-5 h-5 text-blue-400" />
          <span>Interactive Route Planner</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Origin</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Destination</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-red-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Vehicle Type</label>
            <select
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="car">Car (Standard)</option>
              <option value="bike">Motorcycle / Scooter</option>
              <option value="auto">Auto Rickshaw</option>
              <option value="truck">Commercial Truck</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Traffic Congestion</label>
              <span className="text-xs font-mono text-amber-400 font-bold">{traffic}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={traffic}
              onChange={(e) => setTraffic(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-2"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={handleGenerateRoutes}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 py-2.5 rounded-xl transition shadow-lg shadow-blue-600/25 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-blue-200" />}
            <span>Calculate AI Predictions</span>
          </button>
        </div>
      </div>

      {/* Map View */}
      <InteractiveMap
        routes={routes}
        hospitals={hospitals}
        activePath={selectedRoute ? selectedRoute.path : null}
        activeEmergency={false}
        traffic={traffic}
      />

      {/* Route Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {routes.map((r) => {
          const isSelected = selectedRoute?.id === r.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedRoute(r)}
              className={`p-5 rounded-2xl border-2 transition cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-500/10'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                  {r.badge}
                </span>
                {isSelected && (
                  <span className="flex items-center gap-1 text-xs text-blue-400 font-semibold">
                    <Check className="w-3.5 h-3.5" /> Selected
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-white">{r.name}</h3>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Distance</p>
                  <p className="text-sm font-bold text-white">{r.distance} km</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">ETA</p>
                  <p className="text-sm font-bold text-emerald-400">{r.eta} min</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Est. Cost</p>
                  <p className="text-sm font-bold text-slate-300">₹{r.cost}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Route Action Sheet */}
      {selectedRoute && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedRoute.color }} />
              <h3 className="text-lg font-bold text-white">{selectedRoute.name} Details</h3>
            </div>
            <p className="text-xs text-slate-400">
              Trajectory: Node sequence [{selectedRoute.path.join(' → ')}] • Model Confidence: <strong>92.8%</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={handleStartNavigation}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-6 py-3 rounded-xl transition shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
            >
              <Navigation2 className="w-4 h-4" />
              <span>{navigating ? 'Navigation Active (Reroute)' : 'Start Turn-by-Turn GPS'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Navigation Panel */}
      {navigating && (
        <div className="p-5 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl text-slate-200 animate-fadeIn flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Compass className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-300">Simulated Turn-by-Turn Active</p>
              <p className="text-xs text-slate-400">In 200m, keep right onto North Arterial Avenue. Speed limit 45 km/h.</p>
            </div>
          </div>
          <button
            onClick={() => setNavigating(false)}
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800"
          >
            End Navigation
          </button>
        </div>
      )}
    </div>
  );
};

// ==================== EMERGENCY AMBULANCE MODE ====================

const EmergencyPage = ({ hospitals, onSaveToHistory }) => {
  const [ambulanceId, setAmbulanceId] = useState('AMB-702-EXPRESS');
  const [selectedHospital, setSelectedHospital] = useState(hospitals[0] || defaultHospitals[0]);
  const [activeEmergency, setActiveEmergency] = useState(false);
  const [sirenAudio, setSirenAudio] = useState(true);

  const calculated = calculateRoutes(defaultRoadNetwork, 1, 6, 15, 'car');

  const handleToggleEmergency = () => {
    const nextState = !activeEmergency;
    setActiveEmergency(nextState);

    if (nextState) {
      onSaveToHistory({
        id: `emerg-${Date.now()}`,
        start: 'Emergency Incident Point',
        destination: selectedHospital.name,
        distance: 3.2,
        eta: 7,
        vehicle: 'ambulance',
        mode: 'emergency',
        datetime: 'Just now (Priority)',
        confidence: 99
      });
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Emergency Active Banner */}
      {activeEmergency && (
        <div className="bg-red-600 border border-red-500 text-white rounded-2xl p-5 shadow-2xl shadow-red-600/40 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-8 h-8 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-black tracking-wider uppercase">🚑 Emergency Green Corridor Active</h2>
              <p className="text-xs text-red-100">Traffic signals preempted • Hospital ICU triage notified: {selectedHospital.name}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black">06:45</span>
            <p className="text-[10px] uppercase font-bold text-red-200">Target ETA</p>
          </div>
        </div>
      )}

      {/* Ambulance Dispatch Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Hospital className="w-5 h-5 text-red-400" />
            <span>Emergency Ambulance Rapid Routing</span>
          </h2>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
            Priority Protocol 108
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Ambulance Vehicle ID</label>
            <input
              type="text"
              value={ambulanceId}
              onChange={(e) => setAmbulanceId(e.target.value)}
              disabled={activeEmergency}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-red-500 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Target Destination Hospital</label>
            <select
              value={selectedHospital?.id}
              onChange={(e) => {
                const found = hospitals.find(h => h.id === parseInt(e.target.value));
                if (found) setSelectedHospital(found);
              }}
              disabled={activeEmergency}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-red-500 disabled:opacity-60"
            >
              {hospitals.map(h => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.beds} ICU beds available)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Hospital Telemetry Quick Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-950/80 rounded-xl border border-slate-800/80 mb-6">
          <div>
            <p className="text-[11px] text-slate-500">Emergency Phone</p>
            <p className="text-sm font-semibold text-slate-200 mt-0.5">{selectedHospital.phone || "+91-422-4296969"}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Address</p>
            <p className="text-sm font-semibold text-slate-200 mt-0.5">{selectedHospital.address || "Coimbatore Medical Hub"}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Fastest Route ETA</p>
            <p className="text-sm font-bold text-red-400 mt-0.5">~6.8 Minutes (Preemptive)</p>
          </div>
        </div>

        {/* Big Action Button */}
        <button
          onClick={handleToggleEmergency}
          className={`w-full py-4 rounded-xl font-bold text-lg transition flex items-center justify-center gap-3 shadow-xl ${
            activeEmergency
              ? 'bg-slate-800 hover:bg-slate-700 text-red-400 border border-red-500/40 shadow-red-950/50'
              : 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30'
          }`}
        >
          <AlertCircle className="w-6 h-6" />
          <span>{activeEmergency ? 'Cancel Emergency Navigation' : '⚡ INITIATE EMERGENCY ROUTING'}</span>
        </button>
      </div>

      {/* Map View in Emergency Mode */}
      <InteractiveMap
        routes={[{ id: 'emerg-1', path: calculated.fastestPath, color: '#ef4444' }]}
        hospitals={hospitals}
        activePath={calculated.fastestPath}
        activeEmergency={activeEmergency}
        traffic={15}
      />
    </div>
  );
};

// ==================== HOSPITALS DIRECTORY ====================

const HospitalsPage = ({ hospitals, onSelectHospitalForNav }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Hospital className="w-5 h-5 text-amber-400" />
          <span>Nearby Emergency Hospitals & Trauma Centers</span>
        </h2>
        <p className="text-xs text-slate-400">
          Real-time bed availability and direct AI dispatch coordinates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hospitals.map((h) => (
          <div
            key={h.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 p-6 rounded-2xl flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0">
                    <Hospital className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{h.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{h.address}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {h.emergency ? 'Emergency Open' : 'Standard'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 my-4 p-3 bg-slate-950/60 rounded-xl text-center border border-slate-800/80">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Available Beds</p>
                  <p className="text-sm font-bold text-white">{h.beds}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Distance</p>
                  <p className="text-sm font-bold text-slate-300">{h.distance} km</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Est. ETA</p>
                  <p className="text-sm font-bold text-emerald-400">~{Math.round(h.distance * 2.8)} min</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
              <a
                href={`tel:${h.phone}`}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Desk</span>
              </a>
              <button
                onClick={() => onSelectHospitalForNav(h)}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Navigation2 className="w-3.5 h-3.5" />
                <span>Direct Route</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== ROUTE HISTORY PAGE ====================

const RouteHistoryPage = ({ history, onClearHistory }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <span>Route Prediction Logs</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">Past routes computed with travel times and confidence metrics.</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-xs text-slate-400 hover:text-red-400 px-3 py-1.5 rounded-lg bg-slate-800 transition"
          >
            Clear History
          </button>
        )}
      </div>

      <div className="space-y-3">
        {history.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                item.mode === 'emergency' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'
              }`}>
                {item.mode === 'emergency' ? <Hospital className="w-5 h-5" /> : <Navigation2 className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-base font-semibold text-white flex items-center gap-2">
                  <span>{item.start}</span>
                  <ArrowRight className="w-4 h-4 text-slate-500 inline" />
                  <span>{item.destination}</span>
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                  <span>{item.datetime}</span>
                  <span>•</span>
                  <span className="capitalize">{item.vehicle}</span>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">{item.confidence}% Model Confidence</span>
                </div>
              </div>
            </div>

            <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
              <p className="text-base font-bold text-white">{item.distance} km</p>
              <p className="text-xs text-slate-400">{item.eta} minutes ETA</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== USER PROFILE ====================

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: 'Chief Dispatcher / Operations Admin',
    email: 'ops@smartroute.ai',
    vehicle: 'car',
    ambulanceId: 'AMB-702-EXPRESS',
    favouriteLocations: ['City Center Hub', 'North Arterial Avenue', 'Apollo Medical Hub'],
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-2xl">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-400" />
          <span>Operator Profile & Vehicle Config</span>
        </h2>
        <p className="text-xs text-slate-400">Configure default routing preferences and unit identifiers.</p>

        <form onSubmit={handleSave} className="space-y-4 mt-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Display Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Default Vehicle</label>
            <select
              value={profile.vehicle}
              onChange={(e) => setProfile({ ...profile, vehicle: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 capitalize"
            >
              <option value="car">Car (Standard)</option>
              <option value="bike">Motorcycle</option>
              <option value="auto">Auto Rickshaw</option>
              <option value="truck">Commercial Truck</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Registered Ambulance Unit ID</label>
            <input
              type="text"
              value={profile.ambulanceId}
              onChange={(e) => setProfile({ ...profile, ambulanceId: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-xl transition shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 mt-4"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : null}
            <span>{saved ? 'Changes Saved Successfully' : 'Save Preferences'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

// ==================== SETTINGS PAGE ====================

const SettingsPage = ({ backendStatus }) => {
  const [settings, setSettings] = useState({
    liveTrafficStream: true,
    audioAlerts: true,
    aiModelXGBoost: true,
    highContrastMap: false,
  });

  return (
    <div className="space-y-8 animate-fadeIn max-w-3xl">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" />
          <span>System Settings & Telemetry</span>
        </h2>
        <p className="text-xs text-slate-400">Manage real-time predictive feeds and backend endpoints.</p>

        {/* Backend Connectivity Status */}
        <div className="mt-6 p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
              <Server className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">FastAPI Server Connection</p>
              <p className="text-xs text-slate-400">Endpoint: http://127.0.0.1:8000 (Proxy `/api`)</p>
            </div>
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 ${
            backendStatus ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
          }`}>
            <span className={`w-2 h-2 rounded-full ${backendStatus ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            {backendStatus ? 'Online & Healthy' : 'Offline (Mock Mode Active)'}
          </span>
        </div>

        {/* Settings Toggles */}
        <div className="mt-6 space-y-3">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl">
              <div>
                <p className="text-sm font-medium text-slate-200 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Toggle live system behavior</p>
              </div>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, [key]: !value })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  value ? 'bg-blue-600' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    value ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN APPLICATION ====================

export default function SmartRouteAI() {
  const [authenticated, setAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [backendHealthy, setBackendHealthy] = useState(false);
  const [hospitals, setHospitals] = useState(defaultHospitals);
  const [history, setHistory] = useState(defaultHistory);

  // Probe backend on mount
  useEffect(() => {
    async function init() {
      const health = await checkBackendHealth();
      setBackendHealthy(!!health);
      const hosps = await fetchBackendHospitals();
      if (hosps && hosps.length > 0) {
        setHospitals(hosps);
      }
    }
    init();
  }, []);

  const handleSaveToHistory = (newEntry) => {
    setHistory(prev => [newEntry, ...prev]);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  if (!authenticated) {
    return <BiometricAuthModal onAuthenticate={() => setAuthenticated(true)} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'route-planner', label: 'Route Planner', icon: Navigation },
    { id: 'emergency', label: 'Emergency Corridor', icon: AlertCircle, badge: 'SOS' },
    { id: 'hospitals', label: 'Hospitals', icon: Hospital },
    { id: 'history', label: 'Route History', icon: History },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-blue-500 selection:text-white">
      {/* Mobile Top App Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
            <Navigation2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">SmartPredict</h1>
            <p className="text-[10px] text-slate-400">Android v1.0</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold flex items-center gap-1.5 ${
            backendHealthy ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${backendHealthy ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span>{backendHealthy ? 'Online' : 'Mock'}</span>
          </div>

          <button
            onClick={() => setAuthenticated(false)}
            title="Lock App"
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 bg-slate-900 border-r border-slate-800 flex-col justify-between shrink-0 h-screen sticky top-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Navigation2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-tight leading-tight">SmartPredict</h1>
                <p className="text-[11px] text-slate-400">ML Traffic Intelligence</p>
              </div>
            </div>
          </div>

          {/* Backend Status indicator */}
          <div className="mx-4 my-3 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${backendHealthy ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-slate-400">API Server</span>
            </div>
            <span className={`font-mono text-[11px] font-semibold ${backendHealthy ? 'text-emerald-400' : 'text-amber-400'}`}>
              {backendHealthy ? 'FastAPI 8000' : 'Mock Fallback'}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const isActive = currentPage === id;
              return (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition flex items-center justify-between ${
                    isActive
                      ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-600/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="text-sm">{label}</span>
                  </div>
                  {badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => setAuthenticated(false)}
            className="w-full bg-slate-800 hover:bg-red-950/40 hover:text-red-400 hover:border-red-500/40 text-slate-400 border border-slate-700/60 px-4 py-2.5 rounded-xl transition text-xs font-semibold flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock / Switch User</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-950 min-h-screen pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8">
          {currentPage === 'dashboard' && (
            <DashboardPage
              onNavigateToRoute={setCurrentPage}
              stats={{}}
              history={history}
            />
          )}
          {currentPage === 'route-planner' && (
            <RoutePlannerPage
              hospitals={hospitals}
              onSaveToHistory={handleSaveToHistory}
            />
          )}
          {currentPage === 'emergency' && (
            <EmergencyPage
              hospitals={hospitals}
              onSaveToHistory={handleSaveToHistory}
            />
          )}
          {currentPage === 'hospitals' && (
            <HospitalsPage
              hospitals={hospitals}
              onSelectHospitalForNav={(h) => {
                setCurrentPage('route-planner');
              }}
            />
          )}
          {currentPage === 'history' && (
            <RouteHistoryPage
              history={history}
              onClearHistory={handleClearHistory}
            />
          )}
          {currentPage === 'profile' && <ProfilePage />}
          {currentPage === 'settings' && <SettingsPage backendStatus={backendHealthy} />}
        </div>
      </main>

      {/* Mobile Android Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 flex items-center justify-around">
        {navItems.map(({ id, label, icon: Icon, badge }) => {
          const isActive = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => setCurrentPage(id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition relative ${
                isActive ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400 scale-110' : 'text-slate-400'} transition-transform`} />
                {badge && (
                  <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight truncate max-w-[54px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
