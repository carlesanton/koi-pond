import {Segment} from './segment.js';
export class Fish{
    static defaultSizeMin = 50;
    static defaultSizeMax = 100;
    static numSegments = 30;
    static segmentSeparation = 0.05;
    static endSegmentScale = 0.3;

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
        this.angularVelocity = 0;
        this.turnChangeRate = 0.015;
        this.maxTurnSpeed = 0.4;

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

            this.segments.push(new Segment(
                segmentPos,
                segmentSize,
                this.fillColor,
            ))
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

        // Move Body
        for (var s=0; s<this.numSegments; s++){
            var target = this.position;
            if (s>0){
                target = this.segments[s-1].position
            }
            this.segments[s].update(target, this.size * this.segmentSeparation);
        }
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