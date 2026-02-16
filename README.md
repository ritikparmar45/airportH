# Smart Airport Ride Pooling Backend System

 **Overview**

This project implements a production-grade Smart Airport Ride Pooling Backend System using Node.js, Express, and MongoDB.

The system intelligently groups passengers into shared cabs while:
- Optimizing route deviation
- Respecting seat and luggage constraints
- Enforcing detour tolerance
- Preventing overbooking using concurrency control
- Dynamically calculating pricing

##  Problem Statement

Build a backend system that:
- Groups passengers into shared cabs
- Minimizes total travel deviation
- Respects luggage and seat constraints
- Ensures no passenger exceeds detour tolerance
- Handles real-time cancellations
- Supports high concurrency
- Maintains performance under load

##  Sample API Requests

### Create User
```
POST /api/users
```

### Create Ride Request
```
POST /api/rides/request
```

### Cancel Ride
```
POST /api/rides/cancel/:rideId
```

### Get Ride Group
```
GET /api/rides/group/:groupId
```

##  Assumptions
- Drop locations are within a defined city radius.
- Distance calculation uses simplified deviation logic.
- First available cab is assigned if no matching group exists.
- Pricing parameters are configurable constants.

##  Key Highlights
- Greedy Algorithm Implementation
- Geo-spatial Indexing
- Optimistic Locking
- MongoDB Transactions
- Layered Clean Architecture
- Swagger Documentation
- Production-Ready Security Middleware

##  Tech Stack
- **Node.js** — Runtime environment
- **Express.js** — Web framework
- **MongoDB + Mongoose** — NoSQL database with schema modeling
- **Swagger** — API documentation
- **Express-Rate-Limit** — Protection against brute force and DDoS
- **Helmet** — Security headers
- **Morgan** — HTTP request logging

##  Conclusion

This system demonstrates:
- Efficient ride grouping logic
- Concurrency-safe operations
- Scalable architecture
- Performance-oriented database modeling
- Production-ready backend design

## High-Level Architecture

```
Client → Express Middlewares → Controllers → Services → Repositories → MongoDB
```

### Middleware Layer
- **Helmet** (Security headers)
- **CORS**
- **Rate Limiting**
- **JSON parsing**
- **Logging** (Morgan)

### Application Layers
- **Controllers** → Handle HTTP requests
- **Services** → Business logic (Greedy matching, pricing)
- **Repositories** → Database queries
- **Utils** → Pricing & helper functions

## 🗂 Low-Level Design (LLD)

### Core Models

**1️ User**
- `name`
- `phone` (unique)
- `rating`

**2️ Cab**
- `capacity`
- `luggageCapacity`
- `status` (AVAILABLE / ASSIGNED)

**3️ RideRequest**
- `userId` (ref: User)
- `dropLocation` (GeoJSON - 2dsphere indexed)
- `luggageCount`
- `seatRequired`
- `maxDetourTolerance`
- `status` (PENDING / GROUPED / CANCELLED / COMPLETED)

**4️ RideGroup**
- `passengers[]`
- `assignedCab`
- `route`
- `consolidated pricing`
- `version` (for optimistic locking)

##  DSA Approach – Greedy Matching Algorithm

### Algorithm Steps
1. Filter all RideGroups with status = SEARCHING.
2. For each group:
   - Check seat availability
   - Check luggage capacity
   - Calculate new deviation
   - Validate detour tolerance
3. Select the group with minimum additional deviation.
4. If no feasible group exists → create a new RideGroup.

### ⏱ Time & Space Complexity

Let: **n** = number of active SEARCHING ride groups

**Time Complexity:**
- Worst Case: **O(n)** — Each incoming request evaluates all active groups.

**Space Complexity:**
- **O(n)** for storing feasible candidates during evaluation.

##  Dynamic Pricing Formula

```
price = baseFare 
      + (distance × perKmRate) 
      + deviationPenalty 
      - (sharedDiscountFactor × numberOfPassengers)
```

### Components:
- **Base Fare** → Ride initiation cost
- **Distance Cost** → Per KM charge
- **Deviation Penalty** → Added if route deviates significantly
- **Shared Discount** → Incentive for pooling

##  Concurrency Handling Strategy

### 1️ Optimistic Locking
- Each RideGroup has a `version` field.
- Update query pattern: `{ _id, version }`
- If another request modifies the group first → version mismatch → update fails.
- Prevents race conditions (e.g., 2 users joining last seat).

### 2️ ACID Transactions
- MongoDB session-based transactions ensure:
  - RideRequest creation
  - RideGroup update
  - Cab assignment
  - All happen atomically.
- If any step fails → full rollback.

## 🗄 Database Schema & Indexing Strategy

### Indexes Used
```javascript
rideRequestSchema.index({ 'dropLocation.coordinates': '2dsphere' });
rideRequestSchema.index({ status: 1 });
```

### Why?
- **2dsphere** → Fast geospatial queries
- **status index** → Fast filtering of SEARCHING groups

##  Performance Considerations

Although full load testing is not included, the system is designed to handle:
- High concurrency using optimistic locking
- Indexed queries for O(log n) lookup efficiency
- Stateless API design (horizontal scaling ready)
- Connection pooling for DB efficiency
- Lightweight greedy evaluation (O(n))

### Target Goals:
- Support ~10,000 concurrent users (horizontally scalable)
- Handle 100 requests/sec (Node event loop + async DB calls)
- Maintain latency < 300ms under indexed queries

##  Ride Lifecycle Flow
1. User registers
2. User sends ride request
3. System searches existing ride groups
4. Greedy algorithm selects best group
5. Pricing recalculated
6. Transaction commits
7. Ride can be cancelled or completed

##  API Documentation

Swagger UI available at:
```
http://localhost:5000/api-docs
```

##  Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB (local or Atlas)

### Installation
```bash
npm install
```

### Configure Environment
Create `.env` file:
```
MONGO_URI=your_mongo_connection_string
PORT=5000
```

### Seed Sample Data
```bash
node src/utils/seed.js
```

### Start Server
```bash
npm start
```
Server runs on:
```
http://localhost:5000
```
