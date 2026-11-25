export class Segment{
    static defaultSizeMin = 10;
    static defaultSizeMax = 100;

    constructor(position, size, fillColor, angle) {
        this.position = position;
        this.size = size;
        this.fillColor = fillColor;
        this.angle = angle;
    }

    draw() {
        fill(this.fillColor);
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
    update(target, speed, leaderAngle, maxBendAngle) {
        const toTarget = p5.Vector.sub(target, this.position);
        const angleToTarget = toTarget.heading();

        const rawDiff = angleToTarget - leaderAngle;
        const wrappedDiff = atan2(sin(rawDiff), cos(rawDiff));
        const clampedDiff = constrain(wrappedDiff, -maxBendAngle, maxBendAngle);
        const targetAngle = leaderAngle + clampedDiff;

        // Smoothly approach targetAngle instead of snapping abruptly
        const angleDiff = atan2(sin(targetAngle - this.angle), cos(targetAngle - this.angle));
        this.angle += angleDiff * 0.35;

        const behindOffset = p5.Vector.fromAngle(this.angle + PI, speed);
        this.position = p5.Vector.add(target, behindOffset);
        return;
    }
}