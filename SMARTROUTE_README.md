# SmartRoute AI - Professional Route Prediction Web Application

**Version 1.0** | ML-Powered Route Prediction | Biometric Authentication | Emergency Routing

---

## Overview

SmartRoute AI is a professional, full-featured route prediction web application that combines machine learning, OpenStreetMap data, graph-based routing algorithms, and biometric authentication to provide intelligent route recommendations for individual vehicles and emergency ambulances.

### Key Features

✅ **Machine Learning Integration** - XGBoost travel time prediction interface (ready for real model)  
✅ **Graph-Based Routing** - A* and Dijkstra algorithms for optimal path finding  
✅ **Dual Mode Operation** - Individual Vehicle Mode + Emergency Ambulance Mode  
✅ **Biometric Authentication** - Device biometric login with PIN fallback (no fingerprint storage)  
✅ **Interactive Map** - Visual route comparison and traffic visualization  
✅ **Hospital Discovery** - Find nearby hospitals and navigate directly  
✅ **Route History** - Track and review past routes (mock data, ready for DB integration)  
✅ **User Profile** - Personalized preferences and settings  
✅ **Professional Dashboard** - Real-time statistics and route analytics  
✅ **Modular Architecture** - Database layer intentionally separated for your backend  

---

## Project Structure

```
SmartRoute AI
├── Frontend (React + TypeScript + Tailwind CSS)
│   ├── BiometricAuth Component
│   ├── InteractiveMap Component
│   ├── RouteComparison Component
│   ├── Dashboard Page
│   ├── Route Planner Page
│   ├── Emergency Ambulance Mode
│   ├── Hospitals Page
│   ├── Route History Page
│   ├── User Profile Page
│   └── Settings Page
│
├── Service Layer (Mock Services - Ready for Backend Integration)
│   ├── MLPredictionService (→ FastAPI/Python XGBoost)
│   ├── RoutingEngine (A*/Dijkstra)
│   ├── RouteHistoryService (→ Your Database)
│   └── MockDataService (OSM-based Road Network)
│
├── Data Structures
│   ├── Road Network Graph (Nodes, Edges)
│   ├── Hospital Registry
│   ├── Emergency POIs
│   └── Route History Records
│
└── NO Database (Intentionally Left Blank)
    └── Ready for Your Backend Integration
```

---

## Technology Stack

### Frontend
- **React 18+** - Component-based UI framework
- **TypeScript** - Type safety (ready for integration)
- **Tailwind CSS** - Professional styling
- **React Router** - Page navigation
- **Lucide Icons** - Professional icon set

### Backend (Not Implemented - Your Responsibility)
- **Python FastAPI** - RESTful API server
- **XGBoost** - ML model for travel time prediction
- **Scikit-learn** - Machine learning utilities
- **Pandas** - Data processing
- **Your Database** - PostgreSQL, MongoDB, etc.

### Algorithms
- **Dijkstra's Algorithm** - Shortest path finding
- **A* Search** - Heuristic-based optimal routing
- **XGBoost Model** - Travel time prediction (mock interface provided)

### Data
- **OpenStreetMap (OSM)** - Road network, hospitals, POIs
- **Mock Data** - Pre-configured for demo (easily replaceable)

---

## Installation & Setup

### 1. Clone or Download
```bash
git clone <repository-url>
cd smartroute-ai
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Run Development Server
```bash
npm start
# or
yarn start
```

The application will open at `http://localhost:3000`

### 4. Build for Production
```bash
npm run build
# or
yarn build
```

---

## Demo Flow

1. **Launch Application** → Opens landing page with two modes
2. **Biometric Login** → Authenticate using device biometric or 4-digit PIN (demo: 1234)
3. **Select Mode** → Individual Vehicle or Emergency Ambulance
4. **Individual Vehicle Mode**
   - Enter start location and destination
   - Select vehicle type (car, bike, auto, other)
   - Adjust traffic level slider
   - Click "Generate Routes"
   - View three route options: Shortest, Fastest, AI Recommended
   - Select route and view details on interactive map
   - See ETA, distance, traffic, and ML confidence

5. **Emergency Ambulance Mode**
   - Select ambulance ID
   - Choose destination hospital
   - View fastest route on map
   - Click "START EMERGENCY NAVIGATION" for live mode
   - Monitor real-time ETA and distance

6. **Other Pages**
   - Dashboard: View route statistics and analytics
   - Hospitals: Browse nearby hospitals with navigation
   - History: Review past routes
   - Profile: Manage user preferences
   - Settings: Configure app behavior

---

## Architecture Deep Dive

### Service Layer Design

All services are designed to be **modular and replaceable**:

#### MLPredictionService
```javascript
class MLPredictionService {
  predictTravelTime(features) {
    // Currently: Mock formula-based prediction
    // Later: Call your FastAPI endpoint
    // return fetch('/api/ml/predict', { method: 'POST', body: features })
  }
}
```

**Integration Point:**
```python
# Your FastAPI Backend (FastAPI + Python)
from fastapi import FastAPI
from xgboost import XGBRegressor

app = FastAPI()

model = XGBRegressor()  # Load trained model

@app.post("/api/ml/predict")
async def predict_travel_time(features: PredictionRequest):
    prediction = model.predict([features.to_array()])
    return {"predicted_travel_time": prediction[0]}
```

#### RoutingEngine
```javascript
class RoutingEngine {
  findShortestRoute(graph, start, end) {
    // Dijkstra's Algorithm
  }

  findFastestRoute(graph, start, end, hour) {
    // Time-weighted Dijkstra with traffic consideration
  }
}
```

#### RouteHistoryService
```javascript
class RouteHistoryService {
  getHistory() {
    // Currently: Returns mock data
    // Later: Fetch from your backend
    // return fetch('/api/routes/history')
  }
}
```

**Integration Point:**
```python
# Your Database Backend
@app.get("/api/routes/history")
async def get_route_history(user_id: str):
    return db.routes.find({"user_id": user_id})

@app.post("/api/routes/save")
async def save_route(route: RouteData):
    db.routes.insert_one(route.dict())
    return {"success": True}
```

---

## How to Connect Your Database

### Step 1: Identify Service Boundaries

All data-related operations are in these services:
- `RouteHistoryService` - Route records
- User profile data in `ProfilePage` state
- Biometric session data in `BiometricAuth`

### Step 2: Modify Service Layer

Replace mock services with API calls:

```javascript
// OLD (Mock)
class RouteHistoryService {
  getHistory() {
    return [
      { id: 1, start: "Home", ... }
    ];
  }
}

// NEW (Your Backend)
class RouteHistoryService {
  async getHistory(userId) {
    const response = await fetch(`/api/routes/history/${userId}`);
    return response.json();
  }

  async saveRoute(userId, routeData) {
    const response = await fetch('/api/routes/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, ...routeData })
    });
    return response.json();
  }
}
```

### Step 3: Modify Component State

```javascript
// OLD (Local State)
const [routes, setRoutes] = useState([]);

// NEW (Fetch from Backend)
useEffect(() => {
  const historyService = new RouteHistoryService();
  historyService.getHistory(userId).then(data => setRoutes(data));
}, [userId]);
```

### Step 4: Update Save Operations

```javascript
// In Profile Component
const handleSave = async () => {
  await fetch('/api/profile/update', {
    method: 'POST',
    body: JSON.stringify(formData)
  });
  setProfile(formData);
};
```

---

## How to Connect Your ML Backend

### Step 1: Train XGBoost Model

```python
import xgboost as xgb
import pandas as pd

# Load your training data
X_train = pd.read_csv('training_data.csv')
y_train = pd.read_csv('target_data.csv')

# Train model
model = xgb.XGBRegressor(n_estimators=100, max_depth=5)
model.fit(X_train, y_train)

# Save model
model.save_model('travel_time_model.xgb')
```

### Step 2: Create FastAPI Endpoint

```python
from fastapi import FastAPI
from xgboost import XGBRegressor
from pydantic import BaseModel

app = FastAPI()

# Load trained model
model = XGBRegressor()
model.load_model('travel_time_model.xgb')

class PredictionRequest(BaseModel):
    distance_km: float
    road_type: str
    lanes: int
    one_way: bool
    speed_limit: int
    road_surface: str
    traffic_level: int
    average_speed: float
    hour: int
    day_of_week: int
    vehicle_type: str
    hospital_distance: float
    road_condition: str

@app.post("/api/ml/predict")
async def predict_travel_time(request: PredictionRequest):
    # Convert request to model features
    features = extract_features(request)
    
    # Get prediction
    prediction = model.predict([features])
    
    return {
        "predicted_travel_time": float(prediction[0]),
        "predicted_travel_cost": float(prediction[0] * 5),
        "confidence": 0.85
    }

def extract_features(request: PredictionRequest):
    # Convert categorical features, normalize, etc.
    return [
        request.distance_km,
        encode_road_type(request.road_type),
        request.lanes,
        # ... more features
    ]
```

### Step 3: Update MLPredictionService

```javascript
class MLPredictionService {
  async predictTravelTime(features) {
    const response = await fetch('http://your-backend:8000/api/ml/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features)
    });
    return response.json();
  }
}
```

### Step 4: Update Route Planner to Use Real Predictions

```javascript
const generateRoutes = async () => {
  const mlService = new MLPredictionService();
  
  // Get predictions from your ML backend
  const predictions = await mlService.predictTravelTime({
    distance_km: route.distance,
    road_type: 'primary',
    traffic_level: traffic,
    hour: new Date().getHours(),
    vehicle_type: vehicle,
    speed_limit: 40,
  });

  // Use real predictions in route data
  setRoutes([...routesWithRealPredictions]);
};
```

---

## OpenStreetMap Data Integration

### Current Mock Data Structure

```javascript
const mockRoadNetwork = {
  nodes: [
    { id: 1, lat: 11.016, lng: 76.956, name: "Current Location" },
    // nodes represent intersections/points
  ],
  edges: [
    {
      from: 1,
      to: 2,
      distance: 0.7,           // km
      roadType: "primary",      // highway classification
      lanes: 2,
      oneWay: false,
      speedLimit: 40,           // km/h
      condition: "good"         // road surface condition
    }
  ]
};
```

### Integrating Real OSM Data

1. **Extract OSM Data:**
```bash
# Use Overpass API to get road network for your area
# or use osmnx Python library
pip install osmnx
```

```python
import osmnx as ox

# Get road network for Coimbatore
place = "Coimbatore, India"
G = ox.graph_from_place(place, network_type='all')

# Convert to your data structure
nodes = []
edges = []

for node_id, node_data in G.nodes(data=True):
    nodes.append({
        "id": node_id,
        "lat": node_data['y'],
        "lng": node_data['x']
    })

for u, v, edge_data in G.edges(data=True):
    edges.append({
        "from": u,
        "to": v,
        "distance": edge_data.get('length', 0) / 1000,  # meters to km
        "roadType": edge_data.get('highway', 'residential'),
        "lanes": edge_data.get('lanes', 1),
        "speedLimit": edge_data.get('maxspeed', 50)
    })
```

2. **Store in Your Database:**
```python
# Save extracted data to MongoDB or PostgreSQL
db.roads.insert_many(edges)
db.intersections.insert_many(nodes)
```

3. **Serve from Backend:**
```python
@app.get("/api/osm/road-network")
async def get_road_network():
    return db.roads.find()
```

4. **Load in Frontend:**
```javascript
useEffect(() => {
  fetch('/api/osm/road-network')
    .then(r => r.json())
    .then(data => {
      setRoadNetwork({
        nodes: data.nodes,
        edges: data.edges
      });
    });
}, []);
```

---

## Biometric Authentication Details

### Current Implementation

- **Supports:** Device biometric APIs (WebAuthn if available)
- **Fallback:** 4-digit PIN (demo PIN: 1234)
- **No Storage:** No fingerprint or biometric data is stored
- **Session Management:** Simple authentication flag (extend as needed)

### Important Notes

✅ Device handles biometric processing securely  
✅ Only authentication success/failure is transmitted  
✅ No raw biometric data leaves the device  
✅ PIN is demo-only (implement proper hashing in production)

### Production Biometric Setup

```javascript
// Implement proper WebAuthn with your backend
async function registerBiometric() {
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: generateChallenge(),
      rp: { name: "SmartRoute AI" },
      user: { id: userId, name: userEmail, displayName: userName },
      pubKeyCredParams: [{ alg: -7, type: "public-key" }]
    }
  });

  // Send public key to server, never send credential itself
  await fetch('/api/auth/register-biometric', {
    method: 'POST',
    body: JSON.stringify({ credential_id: credential.id })
  });
}

async function authenticateBiometric() {
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: generateChallenge(),
      allowCredentials: [...registeredKeys],
      userVerification: "preferred"
    }
  });

  // Send assertion to server for verification
  const response = await fetch('/api/auth/verify-biometric', {
    method: 'POST',
    body: JSON.stringify(assertion)
  });

  return response.ok;
}
```

---

## Customization Guide

### Changing Map Data Region

```javascript
// In SMARTROUTE_AI.jsx, modify mockRoadNetwork:
const mockRoadNetwork = {
  nodes: [
    { id: 1, lat: YOUR_LATITUDE, lng: YOUR_LONGITUDE, name: "Your Location" },
    // Add more nodes for your region
  ],
  edges: [...]
};
```

### Adding New Vehicle Types

```javascript
// In Route Planner:
<select value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
  <option value="car">Car</option>
  <option value="bike">Bike</option>
  <option value="auto">Auto</option>
  <option value="truck">Truck</option>  {/* Add new type */}
  <option value="electric">Electric Vehicle</option>  {/* Add new type */}
</select>

// Update MLPredictionService to handle new vehicle types
const vehicleMultiplier = {
  car: 1,
  bike: 1.1,
  auto: 0.95,
  truck: 0.8,
  electric: 1.15
}[vehicle_type];
```

### Changing Theme Colors

All colors use Tailwind CSS classes. Search for:
- `bg-blue-600` → Change to `bg-purple-600`, etc.
- `text-blue-400` → Change to `text-purple-400`, etc.
- `border-blue-500` → Change to `border-purple-500`, etc.

### Adjusting Emergency Mode Appearance

Emergency mode uses red (#ef4444, #dc2626). To change:
```javascript
// Search for 'red-' classes in emergency-related code
className="bg-red-50 dark:bg-red-900 border-red-500"
```

---

## API Specifications (For Your Backend)

### Authentication Endpoints
```
POST   /api/auth/login              - Authenticate user
POST   /api/auth/register           - Register new user
GET    /api/auth/verify             - Verify session
POST   /api/auth/logout             - End session
```

### Route Endpoints
```
POST   /api/routes/predict          - Get route predictions
GET    /api/routes/history/{userId} - Get route history
POST   /api/routes/save             - Save new route
DELETE /api/routes/{routeId}        - Delete route
```

### Profile Endpoints
```
GET    /api/profile/{userId}        - Get user profile
POST   /api/profile/update          - Update profile
GET    /api/profile/preferences     - Get route preferences
```

### ML Endpoints
```
POST   /api/ml/predict              - ML travel time prediction
GET    /api/ml/stats                - Get model statistics
```

### OSM Endpoints
```
GET    /api/osm/road-network        - Get road network data
GET    /api/osm/hospitals           - Get hospital data
GET    /api/osm/pois                - Get points of interest
```

---

## Performance Optimization Tips

1. **Memoize Expensive Calculations:**
```javascript
const memoizedRoutes = useMemo(() => generateRoutes(...), [dependencies]);
```

2. **Lazy Load Route History:**
```javascript
const [history, setHistory] = useState([]);
const [page, setPage] = useState(1);

const loadMore = () => {
  fetchRouteHistory(page).then(data => {
    setHistory([...history, ...data]);
    setPage(page + 1);
  });
};
```

3. **Debounce Traffic Level Changes:**
```javascript
const debouncedTrafficChange = useMemo(
  () => debounce((value) => setTraffic(value), 300),
  []
);
```

4. **Cache Road Network:**
```javascript
const roadNetworkCache = new Map();

const getRoadNetwork = async (region) => {
  if (roadNetworkCache.has(region)) {
    return roadNetworkCache.get(region);
  }
  const data = await fetch(`/api/osm/network/${region}`);
  roadNetworkCache.set(region, data);
  return data;
};
```

---

## Troubleshooting

### Map Not Rendering
- Check if mockRoadNetwork has valid nodes and edges
- Verify SVG viewBox dimensions match data ranges
- Check browser console for SVG errors

### Routes Not Generating
- Verify start (ID 1) and end (ID 6) nodes exist in graph
- Check if graph is connected (path exists between nodes)
- Ensure speed_limit values are not 0 (causes division errors)

### ML Predictions Not Working
- Check if MLPredictionService endpoint is accessible
- Verify request format matches backend expectations
- Check for CORS issues if calling cross-origin endpoint

### Authentication Loop
- Verify PIN format is exactly 4 digits
- Check demo PIN is "1234"
- Biometric fallback should activate if WebAuthn unavailable

---

## License & Attribution

- **SmartRoute AI Code:** Proprietary
- **OpenStreetMap Data:** © OpenStreetMap contributors (ODbL 1.0)
- **Icons:** Lucide Icons (MIT License)
- **CSS Framework:** Tailwind CSS (MIT License)

---

## Support & Documentation

### Backend Integration Checklist

- [ ] Create FastAPI application structure
- [ ] Implement database schema for routes, users, hospitals
- [ ] Create authentication endpoints with JWT/session management
- [ ] Train and serialize XGBoost model
- [ ] Create ML prediction endpoint
- [ ] Implement route history CRUD operations
- [ ] Extract and load OSM data for your region
- [ ] Create hospital and POI endpoints
- [ ] Set up CORS for frontend communication
- [ ] Deploy backend server
- [ ] Update API URLs in MLPredictionService
- [ ] Update RouteHistoryService with backend calls
- [ ] Test end-to-end flow

### Frontend Enhancement Ideas

- [ ] Add real-time location tracking
- [ ] Implement live traffic updates
- [ ] Add multi-stop route planning
- [ ] Create estimated cost calculator
- [ ] Add weather integration
- [ ] Implement ride-sharing matching
- [ ] Create driver rating system
- [ ] Add accessibility features
- [ ] Implement offline mode
- [ ] Add analytics dashboard for users

---

## Next Steps

1. **Clone the Repository** - Get the React application running
2. **Set Up Backend** - Create Python FastAPI server structure
3. **Connect Database** - Integrate your database (PostgreSQL/MongoDB)
4. **Train ML Model** - XGBoost model on historical data
5. **Deploy** - Host frontend and backend
6. **Iterate** - Add features and improve predictions

---

**Made with ❤️ for intelligent route prediction. Ready for your database integration.**
