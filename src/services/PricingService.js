class PricingService {
    constructor() {
        this.baseFare = 100;
        this.perKmRate = 12;
        this.sharedDiscountFactor = 20;
        this.deviationPenaltyRate = 15;
    }

    calculatePrice({ distance, numberOfPassengers, deviation = 0 }) {
        const distanceFare = distance * this.perKmRate;
        const deviationPenalty = deviation * this.deviationPenaltyRate;
        const sharedDiscount = this.sharedDiscountFactor * numberOfPassengers;

        const totalFare = this.baseFare + distanceFare + deviationPenalty - sharedDiscount;

        return {
            baseFare: this.baseFare,
            distanceFare,
            deviationPenalty,
            sharedDiscount,
            totalFare: Math.max(totalFare, 50)
        };
    }
}

module.exports = new PricingService();
