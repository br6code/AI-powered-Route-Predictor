# SmartRoute AI - Quick Start Guide

Get SmartRoute AI running in minutes!

---

## Option 1: Run Frontend Only (Demo Mode)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm start
```

### Step 3: Open in Browser
```
http://localhost:3000
```

### Step 4: Login
- **Option A:** Use device biometric (if available)
- **Option B:** Use PIN fallback → Enter `1234`

### Step 5: Explore Features
1. **Dashboard** - View statistics and recent routes
2. **Route Planner** - Generate three route options
   - Enter: "Home" → "Office"
   - Vehicle: Car
   - Traffic: 35%
   - Click "Generate Routes"
3. **Emergency Mode** - Test ambulance routing
4. **Hospitals** - Browse nearby hospitals
5. **History** - View mock route history

---

## Option 2: Full Stack (Frontend + Backend)

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### Backend Setup

#### 1. Create Virtual Environment
```bash
# Create Python virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

#### 2. Install Backend Dependencies
```bash
pip install fastapi uvicorn xgboost scikit-learn pandas python-dotenv
```

#### 3. Run Backend Server
```bash
uvicorn backend_skeleton:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at:
```
http://localhost:8000
API Documentation: http://localhost:8000/docs
```

#### 4. Update Frontend API URLs
In `smartroute-ai.jsx`, update API endpoints:

```javascript
// OLD
const API_BASE = 'http://localhost:8000';

// Update service to call backend
class MLPredictionService {
  async predictTravelTime(features) {
    const response = await fetch(`${API_BASE}/api/ml/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features)
    });
    return response.json();
  }
}
```

---

## File Structure

```
smartroute-ai/
├── smartroute-ai.jsx           # Main React application (COPY THIS)
├── SMARTROUTE_README.md        # Full documentation
├── backend_skeleton.py         # FastAPI template (CUSTOMIZE THIS)
├── QUICKSTART.md              # This file
├── package.json               # Frontend dependencies
└── .env                       # Environment variables (create)
```

---

## Environment Variables

### Frontend (.env in root)
```
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
```

### Backend (.env in root)
```
DATABASE_URL=your_database_connection_string
ML_MODEL_PATH=models/travel_time_model.xgb
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DEBUG=True
```

---

## Features Overview

### 🚗 Individual Vehicle Mode
- Enter start/destination
- Select vehicle (car, bike, auto, other)
- Adjust traffic level (0-100%)
- View 3 routes:
  - **Shortest** - Minimizes distance
  - **Fastest** - Minimizes time
  - **AI Recommended** - ML-optimized route

### 🚑 Emergency Ambulance Mode
- Ambulance ID input
- Hospital selection
- Fastest route priority
- ETA and traffic display
- Active emergency state indication

### 📊 Dashboard
- **Total Routes** - Number of completed routes
- **Avg Travel Time** - Average trip duration
- **Distance Saved** - Total distance optimization
- **ML Accuracy** - Model confidence percentage
- **Recent Routes** - Last 10 trips

### 🏥 Hospitals
- Browse nearby hospitals
- Hospital details (beds, emergency services)
- Distance and ETA calculations
- Direct navigation option

### 📋 Route History
- View past routes
- Filter by date/vehicle/mode
- Quick re-navigation option

### 👤 User Profile
- Edit user information
- Set default vehicle type
- Add favorite locations
- Ambulance ID management

### ⚙️ Settings
- Dark/Light theme toggle
- Notification preferences
- Traffic alert settings
- App version info

---

## Demo Data

### Test Locations
- **Start:** Home (11.016°N, 76.956°E)
- **Destination:** Office (11.035°N, 76.935°E)
- **Alternative:** Hospital (varies by selection)

### Test Vehicles
- Car (standard speed)
- Bike (10% slower)
- Auto (5% faster)
- Other

### Test Values
- **Traffic Levels:** 0-100% (use slider)
- **Demo PIN:** 1234
- **Default Ambulance ID:** AMB-001

---

## Troubleshooting

### Frontend Won't Start
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### CORS Errors
- Ensure backend is running on port 8000
- Check CORS_ORIGINS in backend .env
- Verify frontend is calling correct API URL

### Routes Not Generating
- Check browser console for errors
- Verify road network graph has nodes 1-6
- Ensure ML service endpoint is responding

### Backend Won't Start
```bash
# Check Python version (3.8+ required)
python --version

# Reinstall dependencies
pip install -r requirements.txt

# Check port 8000 is available
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows
```

### Authentication Loop
- PIN is case-sensitive and must be exactly 4 digits
- Demo PIN: **1234**
- Biometric requires HTTPS in production

---

## Common Tasks

### Adding New Vehicle Types

Edit `smartroute-ai.jsx`:
```javascript
<select value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
  <option value="car">Car</option>
  <option value="bike">Bike</option>
  <option value="auto">Auto</option>
  <option value="truck">Truck</option>  {/* Add this */}
</select>
```

Update ML service:
```javascript
const vehicleMultiplier = {
  car: 1,
  bike: 1.1,
  auto: 0.95,
  truck: 0.8  // Add this
}[vehicle_type];
```

### Changing API Endpoints

In any component using the service:
```javascript
const API_BASE = 'https://your-production-api.com';

class RouteService {
  async getRoutes() {
    return fetch(`${API_BASE}/api/routes`).then(r => r.json());
  }
}
```

### Connecting Your Database

In `backend_skeleton.py`, replace:
```python
# Old: Mock data
self.routes = []

# New: Database query
def get_route_history(self, user_id):
    return db.query(Route).filter(Route.user_id == user_id).all()
```

### Loading Real ML Model

In `backend_skeleton.py`:
```python
from xgboost import XGBRegressor

ml_service = MLService()
ml_service.model = XGBRegressor()
ml_service.model.load_model('models/travel_time_model.xgb')
```

---

## Performance Tips

### Frontend Optimization
- Use React DevTools Profiler to identify slow components
- Memoize expensive calculations with `useMemo`
- Lazy load map tiles and route history

### Backend Optimization
- Cache ML model predictions
- Use connection pooling for database
- Add Redis caching for frequently accessed data
- Batch process route calculations

### Network Optimization
- Enable gzip compression
- Minimize JSON response sizes
- Use pagination for history/hospitals
- Cache OSM data locally

---

## Production Deployment

### Frontend Deployment (Vercel/Netlify)

```bash
# Build for production
npm run build

# Upload 'build' folder to Vercel/Netlify
```

Environment variables on hosting platform:
```
REACT_APP_API_URL=https://your-api.com
REACT_APP_ENVIRONMENT=production
```

### Backend Deployment (Railway/Heroku/AWS)

```bash
# Create requirements.txt
pip freeze > requirements.txt

# Create Procfile
echo "web: uvicorn backend_skeleton:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy to Heroku
heroku login
git push heroku main
```

Environment variables on hosting platform:
```
DATABASE_URL=your_postgres_connection
ML_MODEL_PATH=models/model.xgb
CORS_ORIGINS=https://yourdomain.com
DEBUG=False
```

---

## API Testing

### Using FastAPI Docs
```
http://localhost:8000/docs
```

Swagger UI built-in with interactive endpoint testing.

### Example ML Prediction Request
```bash
curl -X POST http://localhost:8000/api/ml/predict \
  -H "Content-Type: application/json" \
  -d '{
    "distance_km": 3.2,
    "road_type": "primary",
    "lanes": 2,
    "one_way": false,
    "speed_limit": 40,
    "road_surface": "asphalt",
    "traffic_level": 35,
    "average_speed": 35,
    "hour": 10,
    "day_of_week": 3,
    "vehicle_type": "car",
    "hospital_distance": 1.5,
    "road_condition": "good"
  }'
```

### Example Route History Request
```bash
curl -X GET http://localhost:8000/api/routes/history/user_001
```

---

## Learning Resources

### For Frontend Development
- React Hooks: https://react.dev/reference/react/hooks
- Tailwind CSS: https://tailwindcss.com/docs
- State Management: Consider Redux/Zustand for complex apps

### For Backend Development
- FastAPI: https://fastapi.tiangolo.com/
- XGBoost: https://xgboost.readthedocs.io/
- SQLAlchemy: https://docs.sqlalchemy.org/ (ORM)

### For ML Integration
- XGBoost Documentation: https://xgboost.readthedocs.io/
- Feature Engineering: https://scikit-learn.org/stable/modules/preprocessing.html
- Model Evaluation: https://scikit-learn.org/stable/modules/model_evaluation.html

### For Routing Algorithms
- Dijkstra's Algorithm: https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm
- A* Search: https://en.wikipedia.org/wiki/A*_search_algorithm
- NetworkX Library: https://networkx.org/ (graph algorithms)

---

## Next Steps

1. ✅ **Run Frontend Demo** → Get familiar with UI/UX
2. ✅ **Set Up Backend** → Create FastAPI server
3. ✅ **Connect Database** → Implement your storage layer
4. ✅ **Train ML Model** → Prepare XGBoost predictions
5. ✅ **Deploy** → Host on your servers
6. ✅ **Iterate** → Add features and improvements

---

## Support

- **Frontend Issues:** Check React console (F12)
- **Backend Issues:** Check FastAPI logs
- **API Issues:** Check http://localhost:8000/docs for endpoint details
- **ML Issues:** Verify model path and feature format

---

## Code Structure Quick Reference

### Adding a New Page
```javascript
// 1. Create component
const NewPage = () => {
  return <div>New Page Content</div>;
};

// 2. Add to navigation
const navigation = [
  // ... existing items
  { id: 'new-page', label: 'New Page', icon: Icon }
];

// 3. Add to page router
{currentPage === 'new-page' && <NewPage />}
```

### Adding a New API Endpoint
```python
# 1. Create request model
class MyRequest(BaseModel):
    field: str

# 2. Create endpoint
@app.post("/api/endpoint")
async def my_endpoint(request: MyRequest):
    return {"result": "data"}

# 3. Call from frontend
fetch('/api/endpoint', {
  method: 'POST',
  body: JSON.stringify(data)
})
```

### Adding a New Service
```javascript
// 1. Create service class
class MyService {
  doSomething(input) {
    return result;
  }
}

// 2. Instantiate
const service = new MyService();

// 3. Use in component
const result = service.doSomething(data);
```

---

**Ready to build? Start with `npm start` and explore! 🚀**
