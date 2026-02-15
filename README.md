# Smart Airport Ride Pooling Backend System

A production-grade MERN stack (Node.js, Express, MongoDB) backend for grouping passengers into shared cabs while optimizing routes and pricing.

## Features
- **Intelligent Ride Grouping**: Greedy algorithm to match passengers based on distance, capacity, and detour tolerance.
- **Dynamic Pricing**: Custom formula considering distance, occupancy, and route deviation.
- **Concurrency Control**: MongoDB transactions and optimistic locking with versioning to prevent overbooking.
- **Layered Architecture**: Clean separation of concerns (Controllers, Services, Repositories, Utils).
- **API Documentation**: Integrated Swagger UI.
- **Performance**: Optimized with connection pooling and indexing.

## Tech Stack
- **Node.js**: Runtime environment.
- **Express.js**: Web framework.
- **MongoDB & Mongoose**: NoSQL database with schema modeling.
- **Swagger**: API documentation.
- **Express-Rate-Limit**: Protection against brute force and DDoS.
- **Helmet**: Security headers.

## Architecture Diagram (High Level)
```text
[ Client ] <---- HTTP/REST ----> [ Rate Limiter / Express Middlewares ]
                                          |
                                          v
                                   [ Controllers ]
                                          |
                                          v
                                    [ Services ] <---- [ Utils / Pricing ]
                                          |
                                          v
                                   [ Repositories ]
                                          |
                                          v
                                    [ MongoDB (ACID Transactions) ]
```

## Low Level Design (LLD)
- **User Model**: Stores basic profile and rating.
- **Cab Model**: Tracks physical capacity and real-time status.
- **RideRequest Model**: Captures intent, destination (GeoJSON), and constraints (detour, seats).
- **RideGroup Model**: The "Session" of a cab ride. Contains current passengers, dynamically updated route, and consolidated pricing.

## DSA: Grouping Logic (Greedy Matching)
The system uses a **Greedy Matching Algorithm** to optimize ride pooling:
1. **Filtering**: When a new request arrives, the system finds all `RideGroups` in `SEARCHING` status.
2. **Feasibility Check**: For each group, it checks:
   - Does the cab have enough seats and luggage space?
   - If this passenger is added, does the NEW detour distance exceed the passenger's `maxDetourTolerance`?
3. **Selection**: Among all feasible groups, the one that results in the **minimum additional deviation** is selected.
4. **Fallback**: If no feasible group exists, a new `RideGroup` is created and assigned an `AVAILABLE` cab.

## Pricing Formula
`price = baseFare + (distance * perKmRate) + (deviationPenalty) - (sharedDiscountFactor * numberOfPassengers)`
- **baseFare**: Flat fee for starting a ride.
- **perKmRate**: Charge based on total route distance.
- **deviationPenalty**: Increases price if the passenger causes a significant detour.
- **sharedDiscount**: Credits given to passengers for sharing the ride.

## Concurrency Strategy
- **Optimistic Locking**: Every `RideGroup` has a `version` field. Updates use `{ _id, version }` in the query. If another process updated the group in the interim, the version match fails, preventing race conditions (e.g., two people joining a 1-seat-left cab simultaneously).
- **ACID Transactions**: MongoDB session transactions are used to ensure that creating a ride request and joining a group (or creating a new one) is atomic. If any part fails (like cab assignment), the whole operation rolls back.

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB installed and running locally

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment:
   Create a `.env` file (already provided in the root) and set your `MONGO_URI`.

### Seed Test Data
Run the following to populate users and cabs:
```bash
node src/utils/seed.js
```

### Start Server
```bash
npm start
```
The server will run on `http://localhost:5000`.

### API Documentation
Visit: `http://localhost:5000/api-docs`

## Sample Postman Collection (JSON structure)
To test the API, you can import this structure into Postman:
- **POST /api/users**: `{"name": "Ritik", "phone": "9999999999"}`
- **POST /api/rides/request**:
```json
{
  "userId": "REPLACE_WITH_USER_ID",
  "dropLocation": {
    "name": "Connaught Place",
    "coordinates": { "type": "Point", "coordinates": [77.2167, 28.6315] }
  },
  "luggageCount": 1,
  "seatRequired": 1,
  "maxDetourTolerance": 5
}
```
- **POST /api/rides/cancel/:rideId**
- **GET /api/rides/group/:groupId**
