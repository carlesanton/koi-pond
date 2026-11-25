export class Segment{
    static defaultSizeMin = 10;
    static defaultSizeMax = 100;

    constructor(position, size, color) {
        this.position = position;
        this.size = size;
        this.color = color;
    }

    draw() {
        fill(this.color);
        // strokeWeight(1);
        circle(this.position.x, this.position.y, this.size);
        // console.log('this.position.x', this.position.x)
        // console.log('this.size', this.size)
    }

    drawShadows() {
        fill(40,40,40,20);
        // strokeWeight(1);
        circle(this.position.x+50, this.position.y+10, this.size);
        // console.log('this.position.x', this.position.x)
        // console.log('this.size', this.size)
    }
    update(target, speed) {
        const toTarget = p5.Vector.sub(target, this.position);
        const angleToTarget = toTarget.heading();

        const behindOffset = p5.Vector.fromAngle(angleToTarget + PI, speed);
        this.position = p5.Vector.add(target, behindOffset);
        return;
    }
    // update() {
    //     // Smoothly change turning rate instead of snapping angle randomly
    //     this.angularVelocity += random(-this.turnChangeRate, this.turnChangeRate);
    //     this.angularVelocity = constrain(
    //         this.angularVelocity,
    //         -this.maxTurnSpeed,
    //         this.maxTurnSpeed
    //     );

    //     // Gently damp turning so fish swim straighter between curves
    //     this.angularVelocity *= 0.96;
    //     this.angle += this.angularVelocity;

    //     // Move forward along the current direction
    //     const velocity = p5.Vector.fromAngle(this.angle, this.speed);
    //     this.position.add(velocity);

    //     this.keepInPond();
    // }

    // keepInPond() {
    //     const halfW = this.pondWidth / 2;
    //     const halfH = this.pondHeight / 2;
    //     const margin = this.size * 0.5;

    //     // Gently steer back toward center when nearing pond edges
    //     if (
    //         abs(this.position.x) > halfW - margin ||
    //         abs(this.position.y) > halfH - margin
    //     ) {
    //         const angleToCenter = atan2(-this.position.y, -this.position.x);
    //         const diff = atan2(
    //             sin(angleToCenter - this.angle),
    //             cos(angleToCenter - this.angle)
    //         );
    //         this.angle += diff * 0.08;
    //     }
    // }
}