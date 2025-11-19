# Backend Refactoring TODO

## Phase 1: Project Structure Setup

- [ ] Create `controllers/` directory and files
- [ ] Create `services/` directory and files
- [ ] Create `models/` directory and files
- [ ] Create `routes/` directory and files
- [ ] Create `utils/` directory and files
- [ ] Create `sockets/` directory and files

## Phase 2: Core Implementation

- [ ] Implement Patient model with in-memory storage
- [ ] Implement Measurement model with in-memory storage
- [ ] Implement Alert model with in-memory storage
- [ ] Implement GlucoseService for business logic
- [ ] Implement AlertService for alert management
- [ ] Implement PatientController for API endpoints
- [ ] Implement MeasurementController for API endpoints
- [ ] Implement AlertController for API endpoints
- [ ] Implement StatusController for server status
- [ ] Implement WebSocket handlers

## Phase 3: Routing and Wiring

- [ ] Create route files for each controller
- [ ] Update index.js to import and use all modules
- [ ] Implement dependency injection pattern
- [ ] Ensure all endpoints work as before

## Phase 4: Testing and Validation

- [ ] Run the server and test all endpoints
- [ ] Verify WebSocket functionality
- [ ] Check for any breaking changes
- [ ] Optimize performance if needed

## Future Enhancements (Post-Refactor)

- [ ] Add database integration (MongoDB/PostgreSQL)
- [ ] Implement authentication/authorization
- [ ] Add data encryption for sensitive medical data
- [ ] Implement rate limiting and security middleware
- [ ] Add comprehensive logging
- [ ] Implement caching layer
