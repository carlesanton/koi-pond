export class Fish{
    static defaultSizeMin = 10;
    static defaultSizeMax = 100;

    constructor(spawnPondWidth, spawnPondHeight) {
        this.pondWidth = spawnPondWidth;
        this.pondHeight = spawnPondHeight;

        this.position = createVector(
            random(-spawnPondWidth / 2, spawnPondWidth / 2),
            random(-spawnPondHeight / 2, spawnPondHeight / 2)
        );
        this.size = random(Fish.defaultSizeMin, Fish.defaultSizeMax);
        this.fillColor = color(
            random(100, 255),
            random(100, 255),
            random(100, 255),
        );

        this.angle = random(TWO_PI);
        this.speed = map(this.size, Fish.defaultSizeMin, Fish.defaultSizeMax, 2.2, 0.9);
        this.angularVelocity = 0;
        this.turnChangeRate = 0.015;
        this.maxTurnSpeed = 0.4;
    }

    draw() {
        fill(this.fillColor);
        strokeWeight(0);
        circle(this.position.x, this.position.y, this.size);
    }

    update() {
        // Smoothly change turning rate instead of snapping angle randomly
        this.angularVelocity += random(-this.turnChangeRate, this.turnChangeRate);
        this.angularVelocity = constrain(
            this.angularVelocity,
            -this.maxTurnSpeed,
            this.maxTurnSpeed
        );

        // Gently damp turning so fish swim straighter between curves
        this.angularVelocity *= 0.96;
        this.angle += this.angularVelocity;

        // Move forward along the current direction
        const velocity = p5.Vector.fromAngle(this.angle, this.speed);
        this.position.add(velocity);

        this.keepInPond();
    }

    keepInPond() {
        const halfW = this.pondWidth / 2;
        const halfH = this.pondHeight / 2;
        const margin = this.size * 0.5;

        // Gently steer back toward center when nearing pond edges
        if (
            abs(this.position.x) > halfW - margin ||
            abs(this.position.y) > halfH - margin
        ) {
            const angleToCenter = atan2(-this.position.y, -this.position.x);
            const diff = atan2(
                sin(angleToCenter - this.angle),
                cos(angleToCenter - this.angle)
            );
            this.angle += diff * 0.08;
        }
    }
}