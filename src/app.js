const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { errorHandler } = require('./middlewares/errorMiddleware');
const { apiLimiter } = require('./middlewares/rateLimiter');

const userRoutes = require('./routes/userRoutes');
const rideRoutes = require('./routes/rideRoutes');
const cabRoutes = require('./routes/cabRoutes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(apiLimiter);

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Smart Airport Ride Pooling API',
            version: '1.0.0',
            description: 'API documentation for the Ride Pooling System',
        },
        servers: [
            {
                url: 'http://localhost:5000',
            },
        ],
    },
    apis: ['./src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use('/api/users', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/cabs', cabRoutes);

app.get('/', (req, res) => {
    res.send('Smart Airport Ride Pooling API is running...');
});

app.use(errorHandler);

module.exports = app;
