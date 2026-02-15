import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Car,
  MapPin,
  Users,
  Briefcase,
  Navigation,
  Plus,
  CheckCircle2,
  AlertCircle,
  Timer,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [cabs, setCabs] = useState([]);
  const [users, setUsers] = useState([]);
  const [rideRequest, setRideRequest] = useState({
    userId: '',
    dropLocationName: '',
    lat: 28.6139,
    lon: 77.2090,
    luggageCount: 1,
    seatRequired: 1,
    maxDetourTolerance: 5
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [activeGroups, setActiveGroups] = useState([]);

  useEffect(() => {
    fetchCabs();
    fetchUsers();
  }, []);

  const fetchCabs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/cabs/available`);
      setCabs(res.data);
    } catch (err) {
      console.error('Error fetching cabs', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE}/users`); // Mocking a fetch for user selection
      setUsers(res.data);
    } catch (err) {
      // If endpoint doesn't exist yet, we'll handle it gracefully
      console.log('User fetch failed, might need seed data');
    }
  };

  const handleRequestRide = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        userId: rideRequest.userId,
        dropLocation: {
          name: rideRequest.dropLocationName,
          coordinates: {
            type: 'Point',
            coordinates: [rideRequest.lon, rideRequest.lat]
          }
        },
        luggageCount: rideRequest.luggageCount,
        seatRequired: rideRequest.seatRequired,
        maxDetourTolerance: rideRequest.maxDetourTolerance
      };
      const res = await axios.post(`${API_BASE}/rides/request`, data);
      setMessage({ type: 'success', text: 'Ride Requested Successfully! Grouped with a cab.' });
      fetchCabs();
      // Add to local active groups for demo
      setActiveGroups([res.data, ...activeGroups]);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to request ride' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  return (
    <div className="container">
      <header>
        <div className="logo">
          <Car size={32} color="#6366f1" />
          <span>PoolPort</span>
        </div>
        <div className="badge">Smart Airport Ride Pooling</div>
      </header>

      <main>
        <div className="grid">
          {/* Ride Request Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card"
          >
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Navigation size={24} /> Request a Ride
            </h2>
            <form onSubmit={handleRequestRide}>
              <div style={{ marginBottom: '1rem' }}>
                <label>User ID (from seed data)</label>
                <input
                  type="text"
                  placeholder="Paste User ObjectId"
                  value={rideRequest.userId}
                  onChange={(e) => setRideRequest({ ...rideRequest, userId: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label>Drop Location Area</label>
                <input
                  type="text"
                  placeholder="e.g. Connaught Place"
                  value={rideRequest.dropLocationName}
                  onChange={(e) => setRideRequest({ ...rideRequest, dropLocationName: e.target.value })}
                  required
                />
              </div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label>Seats Needed</label>
                  <input
                    type="number"
                    min="1"
                    value={rideRequest.seatRequired}
                    onChange={(e) => setRideRequest({ ...rideRequest, seatRequired: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label>Luggage Count</label>
                  <input
                    type="number"
                    min="0"
                    value={rideRequest.luggageCount}
                    onChange={(e) => setRideRequest({ ...rideRequest, luggageCount: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label>Max Detour Tolerance (km)</label>
                <input
                  type="number"
                  value={rideRequest.maxDetourTolerance}
                  onChange={(e) => setRideRequest({ ...rideRequest, maxDetourTolerance: parseInt(e.target.value) })}
                />
              </div>
              <button disabled={loading} className="btn-primary" style={{ width: '100%' }}>
                {loading ? 'Processing...' : 'Find Cabs'} <ChevronRight size={18} />
              </button>
            </form>

            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: message.type === 'success' ? '#4ade80' : '#f87171'
                  }}
                >
                  {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  {message.text}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Stats & Available Cabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card"
            >
              <h3 style={{ marginBottom: '1rem', color: 'var(--accent)' }}>System Status</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '16px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Available Cabs</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{cabs.length}</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '16px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Groups</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{activeGroups.length}</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card"
              style={{ flexGrow: 1 }}
            >
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Car size={20} /> Real-time Cab Availability
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cabs.length > 0 ? cabs.map(cab => (
                  <div key={cab._id} style={{
                    padding: '1rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>{cab.driverName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cab.totalSeats} Seats • {cab.luggageCapacity}kg Luggage</div>
                    </div>
                    <div className="badge">{cab.status}</div>
                  </div>
                )) : (
                  <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                    No available cabs found.
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Active Ride Groups */}
        <AnimatePresence>
          {activeGroups.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginTop: '4rem' }}
            >
              <h2 style={{ marginBottom: '2rem' }}>Active Ride Groups</h2>
              <div className="grid">
                {activeGroups.map(group => (
                  <motion.div
                    layout
                    key={group._id}
                    className="glass-card"
                    style={{ borderLeft: '4px solid var(--accent)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <span className="badge">In Progress</span>
                      <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>₹{group.pricingDetails.totalFare.toFixed(0)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '12px' }}>
                        <Users size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>{group.passengers.length} Passengers</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Fare splitting active</div>
                      </div>
                    </div>
                    <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Optimized Route</div>
                      {group.optimizedRoute.map((stop, idx) => (
                        <div key={idx} style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <small>{idx + 1}.</small> {stop.name}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer style={{ marginTop: '4rem', textAlign: 'center', color: 'var(--text-muted)', paddingBottom: '2rem' }}>
        <p>&copy; 2026 PoolPort - Smart Airport Infrastructure</p>
      </footer>
    </div>
  );
}

export default App;
