import {Segment} from './segment.js';

export class Tail extends Segment{
    static defaultSizeMin = 10;
    static defaultSizeMax = 100;

    constructor(position, size, fillColor) {
        // super(position, size, color(255,255,255));
        super(position, size, fillColor);
        // this.angle = 0;
        // this.position = position;
        // this.size = size;
        // this.color = color;
    }

    draw() {
        push()
        // strokeWeight(1);
        fill(this.fillColor)
        translate(this.position.x, this.position.y)
        rotate(this.angle)
        square(-this.size/2, -this.size/2, this.size);
        pop()

    }
    // update(target, speed) {
    //     super.update(target, speed)
    // }
    update(target, speed) {
        const toTarget = p5.Vector.sub(target, this.position);
        const angleToTarget = toTarget.heading();
        this.angle = angleToTarget;

        const behindOffset = p5.Vector.fromAngle(angleToTarget + PI, speed);
        this.position = p5.Vector.add(target, behindOffset);
        return;
    }
}