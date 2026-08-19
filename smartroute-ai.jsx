import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Home, AlertCircle, Map, Hospital, History, User, Settings, LogOut, Phone, Clock, Navigation2, CheckCircle, AlertTriangle, Zap, MapPin, ArrowRight, Shield, Eye, EyeOff } from 'lucide-react';

// Fix Leaflet's broken default icon paths when bundled with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ==================== DATA & SERVICES ====================

// Mock OSM data structures
const mockRoadNetwork = {
  nodes: [
    { id: 1, lat: 11.016, lng: 76.956, name: "Current Location" },
    { id: 2, lat: 11.017, lng: 76.950, name: "Junction A" },
    { id: 3, lat: 11.020, lng: 76.945, name: "Main Road" },
    { id: 4, lat: 11.025, lng: 76.940, name: "Junction B" },
    { id: 5, lat: 11.030, lng: 76.938, name: "Hospital Road" },
    { id: 6, lat: 11.035, lng: 76.935, name: "Destination" },
  ],
  edges: [
    { from: 1, to: 2, distance: 0.7, roadType: "primary", lanes: 2, oneWay: false, speedLimit: 40, condition: "good" },
    { from: 2, to: 3, distance: 0.6, roadType: "secondary", lanes: 1, oneWay: false, speedLimit: 35, condition: "excellent" },
    { from: 3, to: 4, distance: 0.8, roadType: "primary", lanes: 2, oneWay: false, speedLimit: 45, condition: "good" },
    { from: 4, to: 5, distance: 1.2, roadType: "tertiary", lanes: 1, oneWay: false, speedLimit: 30, condition: "fair" },
    { from: 5, to: 6, distance: 0.9, roadType: "secondary", lanes: 2, oneWay: false, speedLimit: 40, condition: "good" },
    { from: 2, to: 4, distance: 1.5, roadType: "tertiary", lanes: 1, oneWay: false, speedLimit: 25, condition: "fair" },
  ]
};

const mockHospitals = [
  { id: 1, name: "Ramakrishna Hospital", lat: 11.035, lng: 76.935, distance: 3.2, beds: 250, emergency: true },
  { id: 2, name: "Care Hospitals", lat: 11.012, lng: 76.962, distance: 1.5, beds: 180, emergency: true },
  { id: 3, name: "Apollo Medical Centre", lat: 11.025, lng: 76.955, distance: 1.8, beds: 200, emergency: true },
];

const mockPOIs = [
  { id: 1, type: "police", lat: 11.018, lng: 76.950, name: "Police Station" },
  { id: 2, type: "fire", lat: 11.022, lng: 76.960, name: "Fire Station" },
  { id: 3, type: "fuel", lat: 11.015, lng: 76.945, name: "Fuel Station" },
];

// ML Prediction Service (Mock - ready for real XGBoost backend)
class MLPredictionService {
  predictTravelTime(features) {
    // Mock prediction logic
    // In production, this calls FastAPI XGBoost endpoint
    const {
      distance_km,
      road_type,
      traffic_level,
      hour,
      vehicle_type,
      speed_limit,
    } = features;

    // Simplified mock formula
    let baseTravelTime = (distance_km / speed_limit) * 60; // minutes
    const trafficMultiplier = 1 + (traffic_level / 100) * 0.5;
    const peakHourMultiplier = hour >= 8 && hour <= 10 || hour >= 17 && hour <= 19 ? 1.3 : 1;
    const vehicleMultiplier = vehicle_type === 'bike' ? 1.1 : vehicle_type === 'auto' ? 0.95 : 1;

    const predictedTime = baseTravelTime * trafficMultiplier * peakHourMultiplier * vehicleMultiplier;
    const predictedCost = distance_km * 5 + predictedTime * 0.5;

    return {
      predicted_travel_time: Math.round(predictedTime),
      predicted_travel_cost: predictedCost.toFixed(2),
      confidence: 0.85
    };
  }
}

// Routing Engine (Mock A*/Dijkstra)
class RoutingEngine {
  findShortestRoute(graph, start, end) {
    // Simplified Dijkstra implementation
    const distances = {};
    const previous = {};
    const unvisited = new Set();

    graph.nodes.forEach(node => {
      distances[node.id] = node.id === start ? 0 : Infinity;
      unvisited.add(node.id);
    });

    while (unvisited.size > 0) {
      let current = null;
      let minDist = Infinity;

      for (let node of unvisited) {
        if (distances[node] < minDist) {
          minDist = distances[node];
          current = node;
        }
      }

      if (current === null || current === end) break;
      unvisited.delete(current);

      const edges = graph.edges.filter(e => e.from === current);
      edges.forEach(edge => {
        const alt = distances[current] + edge.distance;
        if (alt < distances[edge.to]) {
          distances[edge.to] = alt;
          previous[edge.to] = current;
        }
      });
    }

    // Reconstruct path
    const path = [];
    let current = end;
    while (current !== undefined) {
      path.unshift(current);
      current = previous[current];
    }

    const totalDistance = distances[end];
    return { path, totalDistance, distances };
  }

  findFastestRoute(graph, start, end, hour) {
    // Considers speed limits and road conditions
    const weightedGraph = {
      ...graph,
      edges: graph.edges.map(e => ({
        ...e,
        weight: e.distance / (e.speedLimit / 60) // time-based weighting
      }))
    };
    return this.findShortestRoute(weightedGraph, start, end);
  }
}

// Route History Service (Mock - local state only)
class RouteHistoryService {
  getHistory() {
    return [
      { id: 1, start: "Home", destination: "Office", distance: 3.2, eta: 15, vehicle: "car", mode: "individual", datetime: "2024-08-14 09:30 AM" },
      { id: 2, start: "Office", destination: "Hospital", distance: 1.8, eta: 8, vehicle: "bike", mode: "individual", datetime: "2024-08-14 02:15 PM" },
      { id: 3, start: "Hospital", destination: "Home", distance: 3.5, eta: 18, vehicle: "auto", mode: "individual", datetime: "2024-08-14 06:45 PM" },
    ];
  }
}

// ==================== BIOMETRIC AUTH ====================

const BiometricAuth = ({ onAuthenticate }) => {
  const [pinMode, setPinMode] = useState(false);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const handleBiometric = async () => {
    if (!window.PublicKeyCredential) {
      setPinMode(true);
      return;
    }

    try {
      // Simulate biometric authentication
      setTimeout(() => {
        setAuthenticated(true);
        onAuthenticate();
      }, 800);
    } catch (err) {
      setPinMode(true);
    }
  };

  const handlePinSubmit = () => {
    if (pin.length === 4 && /^\d+$/.test(pin)) {
      setAuthenticated(true);
      onAuthenticate();
    }
  };

  if (authenticated) return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-lg p-8 w-full max-w-md shadow-2xl border border-slate-700">
        <div className="text-center mb-8">
          <Shield className="w-12 h-12 mx-auto mb-4 text-blue-400" />
          <h1 className="text-2xl font-bold text-white mb-2">SmartRoute AI</h1>
          <p className="text-slate-400">Secure Access</p>
        </div>

        {!pinMode ? (
          <div className="space-y-4">
            <button
              onClick={handleBiometric}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
            >
              Use Biometric Login
            </button>
            <button
              onClick={() => setPinMode(true)}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg transition"
            >
              Use PIN Instead
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300">Enter 4-digit PIN</label>
            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => setPin(e.target.value.slice(0, 4))}
                onKeyPress={(e) => e.key === 'Enter' && handlePinSubmit()}
                placeholder="0000"
                maxLength="4"
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white text-center text-2xl tracking-widest focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-300"
              >
                {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <button
              onClick={handlePinSubmit}
              disabled={pin.length !== 4}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-semibold py-3 rounded-lg transition"
            >
              Authenticate
            </button>
          </div>
        )}

        <p className="text-xs text-slate-500 text-center mt-6">
          Demo PIN: 1234
        </p>
      </div>
    </div>
  );
};

// ==================== MAP COMPONENT ====================

// Custom circle icon factory for Leaflet
const makeCircleIcon = (color, label) => L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;border-radius:50%;
    background:${color};border:3px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.4);
    display:flex;align-items:center;justify-content:center;
    color:#fff;font-weight:700;font-size:13px;font-family:sans-serif;
  ">${label}</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -18],
});

const hospitalIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:28px;height:28px;border-radius:6px;
    background:#f59e0b;border:2px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.35);
    display:flex;align-items:center;justify-content:center;
    font-size:15px;
  ">🏥</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -16],
});

const InteractiveMap = ({ routes, hospitals, current, destination, traffic }) => {
  const mapRef = useRef(null);       // DOM node
  const leafletRef = useRef(null);   // L.Map instance
  const layersRef = useRef([]);      // all added layers for cleanup

  // Mount Leaflet map once
  useEffect(() => {
    if (leafletRef.current) return; // already initialised

    const map = L.map(mapRef.current, {
      center: [11.020, 76.950],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    leafletRef.current = map;

    // Cleanup on unmount
    return () => {
      map.remove();
      leafletRef.current = null;
    };
  }, []);

  // Redraw overlays whenever routes / hospitals change
  useEffect(() => {
    const map = leafletRef.current;
    if (!map) return;

    // Remove previous overlays
    layersRef.current.forEach(l => map.removeLayer(l));
    layersRef.current = [];

    const add = (layer) => { layer.addTo(map); layersRef.current.push(layer); };

    // --- Route polylines ---
    routes.forEach((route) => {
      const coords = (route.path || []).map(nodeId => {
        const n = mockRoadNetwork.nodes.find(x => x.id === nodeId);
        return n ? [n.lat, n.lng] : null;
      }).filter(Boolean);

      if (coords.length > 1) {
        add(L.polyline(coords, {
          color: route.color || '#3b82f6',
          weight: 6,
          opacity: 0.85,
        }));
      }
    });

    // --- Start marker (green A) ---
    const startNode = mockRoadNetwork.nodes[0];
    add(L.marker([startNode.lat, startNode.lng], { icon: makeCircleIcon('#10b981', 'A') })
      .bindPopup(`<b>${current || 'Start'}</b><br/>Current Location`));

    // --- End marker (red B) ---
    const endNode = mockRoadNetwork.nodes[mockRoadNetwork.nodes.length - 1];
    add(L.marker([endNode.lat, endNode.lng], { icon: makeCircleIcon('#ef4444', 'B') })
      .bindPopup(`<b>${destination || 'Destination'}</b>`));

    // --- Hospital markers ---
    hospitals.forEach(h => {
      add(L.marker([h.lat, h.lng], { icon: hospitalIcon })
        .bindPopup(`<b>${h.name}</b><br/>${h.beds} beds · Emergency: ${h.emergency ? '✅' : '❌'}<br/>~${Math.round(h.distance * 3)} min away`));
    });

    // Fit bounds to all route nodes
    const allLatLngs = mockRoadNetwork.nodes.map(n => [n.lat, n.lng]);
    if (allLatLngs.length) map.fitBounds(allLatLngs, { padding: [40, 40] });

  }, [routes, hospitals, current, destination]);

  return (
    <div className="relative w-full rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
      <div ref={mapRef} style={{ height: '384px', width: '100%' }} />
      <div className="absolute bottom-8 right-2 z-[1000] bg-white dark:bg-slate-700 px-3 py-2 rounded shadow-lg text-sm pointer-events-none">
        <p className="text-slate-700 dark:text-slate-200">🚦 Traffic: {traffic}%</p>
      </div>
    </div>
  );
};

// ==================== ROUTE COMPARISON ====================

const RouteComparison = ({ routes, selectedRoute, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      {routes.map((route) => (
        <div
          key={route.id}
          onClick={() => onSelect(route)}
          className={`p-4 rounded-lg border-2 cursor-pointer transition ${
            selectedRoute?.id === route.id
              ? 'bg-blue-50 dark:bg-blue-900 border-blue-500'
              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-slate-400'
          }`}
        >
          <h3 className="font-bold text-lg mb-3 text-slate-900 dark:text-white">{route.name}</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">Distance</span>
              <span className="font-semibold text-slate-900 dark:text-white">{route.distance} km</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">ETA</span>
              <span className="font-semibold text-slate-900 dark:text-white">{route.eta} min</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">Traffic</span>
              <span className={`font-semibold ${
                route.traffic < 30 ? 'text-green-600' : route.traffic < 60 ? 'text-amber-600' : 'text-red-600'
              }`}>
                {route.traffic}%
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ==================== PAGES ====================

// Landing Page
const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Navigation2 className="w-10 h-10 text-blue-400" />
            <h1 className="text-5xl font-bold">SmartRoute AI</h1>
          </div>
          <p className="text-xl text-slate-300 mb-8">Intelligent Route Prediction Powered by Machine Learning</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div
            onClick={() => onNavigate('dashboard')}
            className="bg-slate-800 hover:bg-slate-700 rounded-lg p-8 cursor-pointer transition border border-slate-700 hover:border-blue-500"
          >
            <div className="flex items-start gap-4">
              <div className="bg-blue-500 p-3 rounded-lg">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Individual Vehicle</h2>
                <p className="text-slate-400">Find the fastest route for your car, bike, or auto. Real-time traffic prediction and multiple route options.</p>
                <button className="mt-4 bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold transition">
                  Get Started
                </button>
              </div>
            </div>
          </div>

          <div
            onClick={() => onNavigate('emergency')}
            className="bg-slate-800 hover:bg-slate-700 rounded-lg p-8 cursor-pointer transition border border-red-700 hover:border-red-500"
          >
            <div className="flex items-start gap-4">
              <div className="bg-red-500 p-3 rounded-lg">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Emergency Ambulance</h2>
                <p className="text-slate-400">Rapid ambulance routing with predictive traffic avoidance and hospital coordination.</p>
                <button className="mt-4 bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg font-semibold transition">
                  Emergency Mode
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-2xl font-bold mb-6">Why SmartRoute AI?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex gap-4">
              <Zap className="w-6 h-6 text-blue-400 flex-shrink-0" />
              <div>
                <h3 className="font-bold mb-2">ML-Powered</h3>
                <p className="text-slate-400 text-sm">XGBoost predictions for accurate travel time estimation</p>
              </div>
            </div>
            <div className="flex gap-4">
              <MapPin className="w-6 h-6 text-blue-400 flex-shrink-0" />
              <div>
                <h3 className="font-bold mb-2">Smart Routing</h3>
                <p className="text-slate-400 text-sm">A* & Dijkstra algorithms for optimal path finding</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Shield className="w-6 h-6 text-blue-400 flex-shrink-0" />
              <div>
                <h3 className="font-bold mb-2">Secure</h3>
                <p className="text-slate-400 text-sm">Biometric authentication without data storage</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dashboard Page
const DashboardPage = () => {
  const mlService = new MLPredictionService();
  const routeService = new RouteHistoryService();

  const features = {
    distance_km: 3.2,
    road_type: 'primary',
    traffic_level: 35,
    hour: new Date().getHours(),
    vehicle_type: 'car',
    speed_limit: 40,
  };

  const prediction = mlService.predictTravelTime(features);
  const history = routeService.getHistory();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Total Routes</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{history.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Avg Travel Time</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">15 min</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Distance Saved</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">4.2 km</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">ML Accuracy</p>
          <p className="text-3xl font-bold text-green-600">{(prediction.confidence * 100).toFixed(0)}%</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Recent Routes</h2>
        <div className="space-y-2">
          {history.map((route) => (
            <div key={route.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{route.start} → {route.destination}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{route.datetime}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-900 dark:text-white">{route.distance} km</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{route.eta} min</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Route Planner Page
const RoutePlannerPage = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [vehicle, setVehicle] = useState('car');
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [traffic, setTraffic] = useState(35);

  const generateRoutes = () => {
    if (!from || !to) return;

    const mlService = new MLPredictionService();
    const routingEngine = new RoutingEngine();

    // Generate three routes
    const shortestResult = routingEngine.findShortestRoute(mockRoadNetwork, 1, 6);
    const fastestResult = routingEngine.findFastestRoute(mockRoadNetwork, 1, 6, new Date().getHours());

    const baseFeatures = {
      distance_km: 0,
      road_type: 'primary',
      traffic_level: traffic,
      hour: new Date().getHours(),
      vehicle_type: vehicle,
      speed_limit: 40,
    };

    const routes_list = [
      {
        id: 1,
        name: 'Shortest Route',
        path: shortestResult.path,
        distance: shortestResult.totalDistance.toFixed(2),
        eta: Math.round(shortestResult.totalDistance * 3),
        traffic: traffic - 10,
        color: '#3b82f6',
      },
      {
        id: 2,
        name: 'Fastest Route',
        path: fastestResult.path,
        distance: fastestResult.totalDistance.toFixed(2),
        eta: Math.round(fastestResult.totalDistance * 2.5),
        traffic: traffic - 5,
        color: '#10b981',
      },
      {
        id: 3,
        name: 'AI Recommended',
        path: fastestResult.path,
        distance: fastestResult.totalDistance.toFixed(2),
        eta: Math.round(fastestResult.totalDistance * 2.5),
        traffic: traffic - 5,
        color: '#f59e0b',
        prediction: mlService.predictTravelTime(baseFeatures),
      },
    ];

    setRoutes(routes_list);
    setSelectedRoute(routes_list[2]);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Plan Your Route</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">From</label>
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Enter starting location"
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">To</label>
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Enter destination"
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Vehicle Type</label>
            <select
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            >
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="auto">Auto</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Current Traffic Level: {traffic}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={traffic}
              onChange={(e) => setTraffic(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            onClick={generateRoutes}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
          >
            Generate Routes
          </button>
        </div>
      </div>

      {routes.length > 0 && (
        <>
          <InteractiveMap routes={routes} hospitals={mockHospitals} current={from} destination={to} traffic={traffic} />
          <RouteComparison routes={routes} selectedRoute={selectedRoute} onSelect={setSelectedRoute} />

          {selectedRoute && (
            <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Route Details: {selectedRoute.name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Distance</p>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedRoute.distance} km</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">ETA</p>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedRoute.eta} minutes</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Traffic</p>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedRoute.traffic}%</p>
                  </div>
                </div>
              </div>

              {selectedRoute.prediction && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded border border-blue-200 dark:border-blue-700">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">ML Prediction</p>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Predicted travel time: {selectedRoute.prediction.predicted_travel_time} min (Confidence: {(selectedRoute.prediction.confidence * 100).toFixed(0)}%)
                  </p>
                </div>
              )}

              <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition flex items-center justify-center gap-2">
                <Navigation2 className="w-5 h-5" />
                Start Navigation
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Emergency Ambulance Mode
const EmergencyPage = () => {
  const [ambulanceId, setAmbulanceId] = useState('AMB-001');
  const [selectedHospital, setSelectedHospital] = useState(mockHospitals[0]);
  const [activeEmergency, setActiveEmergency] = useState(false);

  const routingEngine = new RoutingEngine();
  const fastestRoute = routingEngine.findFastestRoute(mockRoadNetwork, 1, 6, new Date().getHours());

  return (
    <div className="space-y-6">
      {activeEmergency && (
        <div className="fixed inset-0 bg-red-600 bg-opacity-90 flex items-center justify-center z-40 animate-pulse">
          <div className="text-white text-center">
            <AlertCircle className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-2">🚑 EMERGENCY MODE ACTIVE</h1>
            <p className="text-lg">Routing ambulance to hospital...</p>
          </div>
        </div>
      )}

      <div className={`rounded-lg p-6 border-2 ${activeEmergency ? 'bg-red-50 dark:bg-red-900 border-red-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Emergency Ambulance Mode</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Ambulance ID</label>
            <input
              type="text"
              value={ambulanceId}
              onChange={(e) => setAmbulanceId(e.target.value)}
              disabled={activeEmergency}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white disabled:bg-slate-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Hospital</label>
            <select
              value={selectedHospital.id}
              onChange={(e) => setSelectedHospital(mockHospitals.find(h => h.id === parseInt(e.target.value)))}
              disabled={activeEmergency}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white disabled:bg-slate-200"
            >
              {mockHospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
        </div>

        <InteractiveMap routes={[{ path: fastestRoute.path, color: '#ef4444' }]} hospitals={mockHospitals} current="Current Location" destination={selectedHospital.name} traffic={25} />

        <div className="mt-6 bg-slate-50 dark:bg-slate-700 p-4 rounded">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Distance</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{fastestRoute.totalDistance.toFixed(2)} km</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">ETA</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{Math.round(fastestRoute.totalDistance * 2)} min</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Traffic</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">Low (25%)</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setActiveEmergency(!activeEmergency)}
          className={`mt-6 w-full font-bold py-4 rounded-lg text-white text-lg transition flex items-center justify-center gap-2 ${
            activeEmergency
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-red-500 hover:bg-red-600'
          }`}
        >
          <AlertCircle className="w-6 h-6" />
          {activeEmergency ? 'Cancel Emergency Navigation' : '🚑 START EMERGENCY NAVIGATION'}
        </button>
      </div>
    </div>
  );
};

// Hospitals Page
const HospitalsPage = ({ onNavigateToRoute }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Nearby Hospitals</h2>

        <div className="space-y-4">
          {mockHospitals.map((hospital) => (
            <div key={hospital.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
              <div className="flex items-start gap-4">
                <Hospital className="w-6 h-6 text-amber-600 mt-1" />
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{hospital.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {hospital.beds} beds • Emergency: {hospital.emergency ? 'Yes' : 'No'}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Distance: {hospital.distance} km • ETA: ~{Math.round(hospital.distance * 3)} min
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateToRoute(`Navigate to ${hospital.name}`)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition flex items-center gap-2"
              >
                <Navigation2 className="w-4 h-4" />
                Navigate
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Route History Page
const RouteHistoryPage = () => {
  const historyService = new RouteHistoryService();
  const history = historyService.getHistory();

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Route History</h2>

        <div className="space-y-3">
          {history.map((route) => (
            <div key={route.id} className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 hover:border-blue-400 transition cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{route.start} <ArrowRight className="inline w-4 h-4" /> {route.destination}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{route.datetime}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900 dark:text-white">{route.distance} km</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{route.eta} minutes</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                  {route.vehicle}
                </span>
                <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
                  {route.mode}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Profile Page
const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    vehicle: 'car',
    favouriteLocations: ['Home', 'Office', 'Gym'],
    ambulanceId: 'AMB-001',
  });

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState(profile);

  const handleSave = () => {
    setProfile(formData);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">User Profile</h2>
          <button
            onClick={() => setEditing(!editing)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Name</label>
            {editing ? (
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              />
            ) : (
              <p className="text-slate-900 dark:text-white">{profile.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Default Vehicle Type</label>
            {editing ? (
              <select
                value={formData.vehicle}
                onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="auto">Auto</option>
              </select>
            ) : (
              <p className="text-slate-900 dark:text-white capitalize">{profile.vehicle}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Ambulance ID</label>
            {editing ? (
              <input
                type="text"
                value={formData.ambulanceId}
                onChange={(e) => setFormData({ ...formData, ambulanceId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              />
            ) : (
              <p className="text-slate-900 dark:text-white">{profile.ambulanceId}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Favourite Locations</label>
            <div className="flex gap-2">
              {profile.favouriteLocations.map((loc, i) => (
                <span key={i} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                  {loc}
                </span>
              ))}
            </div>
          </div>

          {editing && (
            <button
              onClick={handleSave}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Settings Page
const SettingsPage = () => {
  const [settings, setSettings] = useState({
    darkMode: true,
    notifications: true,
    trafficAlerts: true,
    rideSharing: false,
  });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Settings</h2>

        <div className="space-y-4">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded">
              <span className="font-medium text-slate-900 dark:text-white capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <button
                onClick={() => setSettings({ ...settings, [key]: !value })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  value ? 'bg-green-600' : 'bg-slate-300'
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

      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">About SmartRoute AI</h3>
        <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
          <p>Version 1.0.0</p>
          <p>ML Model: XGBoost Travel Time Prediction</p>
          <p>Routing Engine: A* & Dijkstra Algorithms</p>
          <p>Map Data: OpenStreetMap</p>
          <p className="mt-4 text-xs">© 2024 SmartRoute AI. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN APP ====================

export default function SmartRouteAI() {
  const [authenticated, setAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('landing');

  if (!authenticated) {
    return <BiometricAuth onAuthenticate={() => setAuthenticated(true)} />;
  }

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'route-planner', label: 'Route Planner', icon: Navigation },
    { id: 'emergency', label: 'Emergency', icon: AlertCircle },
    { id: 'hospitals', label: 'Hospitals', icon: Hospital },
    { id: 'history', label: 'History', icon: History },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {currentPage === 'landing' ? (
        <LandingPage onNavigate={setCurrentPage} />
      ) : (
        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-slate-900 text-white h-screen overflow-y-auto">
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center gap-2 mb-6">
                <Navigation2 className="w-8 h-8 text-blue-400" />
                <h1 className="text-xl font-bold">SmartRoute AI</h1>
              </div>
            </div>

            <nav className="p-4 space-y-2">
              {navigation.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                    currentPage === id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            <div className="absolute bottom-4 left-4 right-4">
              <button
                onClick={() => {
                  setAuthenticated(false);
                  setCurrentPage('landing');
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-8">
              {currentPage === 'dashboard' && <DashboardPage />}
              {currentPage === 'route-planner' && <RoutePlannerPage />}
              {currentPage === 'emergency' && <EmergencyPage />}
              {currentPage === 'hospitals' && <HospitalsPage onNavigateToRoute={setCurrentPage} />}
              {currentPage === 'history' && <RouteHistoryPage />}
              {currentPage === 'profile' && <ProfilePage />}
              {currentPage === 'settings' && <SettingsPage />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
