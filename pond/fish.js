import {Segment} from './segment.js';
import {Tail} from './tail.js';
export class Fish{
    static defaultSizeMin = 50;
    static defaultSizeMax = 100;
    static numSegments = 30;
    static segmentSeparation = 0.05;
    static endSegmentScale = 0.3;
    static maxBendAngle = 0.15;

    constructor(spawnPondWidth, spawnPondHeight) {
        this.pondWidth = spawnPondWidth;
        this.pondHeight = spawnPondHeight;

        this.position = createVector(
            random(-spawnPondWidth / 2, spawnPondWidth / 2),
            random(-spawnPondHeight / 2, spawnPondHeight / 2)
        );
        this.size = random(Fish.defaultSizeMin, Fish.defaultSizeMax);
        this.fillColor = color(
            random(180, 220),
            random(50, 110),
            random(10, 30),
        );

        this.angle = random(TWO_PI);
        this.speed = map(this.size, Fish.defaultSizeMin, Fish.defaultSizeMax, 2.2, 0.9);
        this.minSpeed = this.speed;
        this.maxSpeed = 4.0*this.speed;
        this.angularVelocity = 0;
        this.turnChangeRate = 0.005;
        this.maxTurnSpeed = 0.2;
        this.maxBendAngle = Fish.maxBendAngle;
        this.orbitDir = random() < 0.5 ? 1 : -1;
        this.orbitRadius = random(55, 95);

        this.segments = []
        this.numSegments = Fish.numSegments;
        this.segmentSeparation = Fish.segmentSeparation;
        this.endSegmentScale = Fish.endSegmentScale;
        const stepSpacing = this.size * this.segmentSeparation;

        for (var s=1; s<=this.numSegments; s++){
            const offset = p5.Vector.fromAngle(this.angle + PI, stepSpacing * s);
            const segmentPos = p5.Vector.add(this.position, offset);

            const progress = s / this.numSegments; // 0 -> 1 from front to tail
            const segmentSize = lerp(this.size * 0.85, this.size * this.endSegmentScale, progress);

            var newSegment = new Segment(
                segmentPos,
                segmentSize,
                this.fillColor,
                this.angle,
            )
            if (s==this.numSegments) {
                newSegment = new Tail(
                    segmentPos,
                    segmentSize,
                    this.fillColor,
                    this.angle,
                )
            }
            this.segments.push(newSegment)
        }
        // console.log('this.segments', this.segments)
    }

    draw() {
        this.drawShadows()
        fill(this.fillColor);
        strokeWeight(0);
        // circle(this.position.x, this.position.y, this.size);
        // console.log(this.segments);
        // for (segment of this.segments) {
        //     segment.draw()
        // }
        for (var s=0; s<this.numSegments; s++){
            this.segments[s].draw()
        }
    }

    drawShadows() {
        fill(this.fillColor);
        strokeWeight(0);
        // circle(this.position.x, this.position.y, this.size);
        // console.log(this.segments);
        // for (segment of this.segments) {
        //     segment.draw()
        // }
        for (var s=0; s<this.numSegments; s++){
            this.segments[s].drawShadows()
        }
    }

    update(targetPos = null, seekMouse = false) {
        const startAngle = this.angle;
        let orbitSpeedMult = 1.0;
        if (seekMouse && targetPos) {
            orbitSpeedMult = this.orbitOrSeek(targetPos, this.orbitRadius, this.orbitDir, 0.08);
            this.angularVelocity += random(-this.turnChangeRate * 0.2, this.turnChangeRate * 0.2);
            this.angularVelocity = constrain(this.angularVelocity, -this.maxTurnSpeed, this.maxTurnSpeed);
            this.angularVelocity *= 0.92;
            this.angle += this.angularVelocity * 0.25;
            this.speed *= 2.09;
        } else {
            // Regular wandering
            this.angularVelocity += random(-this.turnChangeRate, this.turnChangeRate);
            this.angularVelocity = constrain(this.angularVelocity, -this.maxTurnSpeed, this.maxTurnSpeed);
            this.angularVelocity *= 0.96;
            this.angle += this.angularVelocity;
            this.speed *= 0.91;
        }

        this.speed = constrain(this.speed, this.minSpeed, this.maxSpeed)

        const turnRatio = this.keepInPond();

        // Cap total angle change per frame so turns stay smooth and body doesn't snap
        const maxFrameTurn = this.maxTurnSpeed * 1.25;
        const clampedTurn = constrain(this.wrapAngle(this.angle - startAngle), -maxFrameTurn, maxFrameTurn);
        this.angle = startAngle + clampedTurn;

        const currentSpeed = this.speed * orbitSpeedMult * lerp(1.0, 0.75, turnRatio);
        const velocity = p5.Vector.fromAngle(this.angle, currentSpeed);
        this.position.add(velocity);

        // Update body chain from head (0) to tail
        let leaderAngle = this.angle;
        for (let s = 0; s < this.numSegments; s++) {
            const target = s === 0 ? this.position : this.segments[s - 1].position;
            this.segments[s].update(
                target,
                this.size * this.segmentSeparation,
                leaderAngle,
                this.maxBendAngle
            );
            leaderAngle = this.segments[s].angle;
        }
    }

    keepInPond() {
        const halfW = this.pondWidth / 2;
        const halfH = this.pondHeight / 2;
        const margin = this.size * 1.1; // Start turning early for a wider arc
        const maxTurnStep = this.maxTurnSpeed * 1.15; // Cap single-frame turn snap

        const outX = max(0, abs(this.position.x) - (halfW - margin));
        const outY = max(0, abs(this.position.y) - (halfH - margin));

        if (outX > 0 || outY > 0) {
            const angleToCenter = atan2(-this.position.y, -this.position.x);
            const diff = atan2(
                sin(angleToCenter - this.angle),
                cos(angleToCenter - this.angle)
            );

            // Scale turn strength smoothly as the fish gets closer to the edge
            const urgency = constrain(max(outX, outY) / margin, 0.15, 1);
            const turnDelta = constrain(diff * 0.12 * urgency, -maxTurnStep, maxTurnStep);

            this.angle += turnDelta;

            // Blend angularVelocity toward the turn direction so wandering doesn't fight it
            this.angularVelocity = lerp(this.angularVelocity, turnDelta, 0.35);

            // Keep head inside pond bounds
            this.position.x = constrain(this.position.x, -halfW + this.size * 0.4, halfW - this.size * 0.4);
            this.position.y = constrain(this.position.y, -halfH + this.size * 0.4, halfH - this.size * 0.4);

            return urgency;
        }

        return 0;
    }
    wrapAngle(a) {
        return atan2(sin(a), cos(a));
    }

    orbitOrSeek(targetPos, orbitRadius = 100, orbitDir = 1, turnStrength = 0.08) {
        const toTarget = p5.Vector.sub(targetPos, this.position);
        const dist = toTarget.mag();

        if (dist < 1) return 0;

        let desiredAngle;
        let speedMultiplier = 1.0;

        if (dist > orbitRadius * 1.15) {
            // Approach the orbit zone
            desiredAngle = toTarget.heading();
        } else {
            // Vector pointing from mouse -> fish
            const radialOut = p5.Vector.sub(this.position, targetPos).normalize();

            // Tangent direction (+90 deg or -90 deg) for circular motion around the mouse
            const tangentAngle = radialOut.heading() + (HALF_PI * orbitDir);

            // Gently pull inward if slightly outside orbitRadius, or push outward if too close
            // const radialError = constrain((orbitRadius - dist) / orbitRadius, -0.5, 0.5);
            const radialError = constrain((orbitRadius - dist) / orbitRadius, -1, 1);
            const inwardAngle = toTarget.heading();
            const radialBlend = this.wrapAngle(inwardAngle - tangentAngle) * (radialError * 0.6);

            desiredAngle = tangentAngle + radialBlend;

            // Slightly ease speed while orbiting so curves stay smooth
            speedMultiplier = 0.85;
        }

        const diff = this.wrapAngle(desiredAngle - this.angle);
        const maxStep = this.maxTurnSpeed * 1.25;
        const step = constrain(diff * turnStrength, -maxStep, maxStep);

        this.angle += step;
        this.angularVelocity = lerp(this.angularVelocity, step, 0.25);

        return speedMultiplier;
    }
}