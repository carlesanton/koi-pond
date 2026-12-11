import {Segment} from './segment.js';
import {Tail} from './tail.js';
export class Fish{
    static defaultSizeMin = 1;
    static defaultSizeMax = 2;
    static numSegments = 15;
    static segmentSeparation = 5;
    static endSegmentScale = 0.0;
    static maxBendAngle = 0.05;

    // Perimeter deafault shape
    static headStartPoint = .6;
    static bodyCurvatureDecayPower = 1.4;
    static thickness = 30;

    // Fins
    // Pectoral
    static pectoralFinsPos = 0.25; // relative to its lenght
    static pectoralFinsWidth = .15; // relative to its lenght
    static pectoralFinsHeight = 6; // relative to its lenght
    // Pelvic
    static pelvicFinsPos = 0.55; // relative to its lenght
    static pelvicFinsWidth = .2; // relative to its lenght
    static pelvicFinsHeight = 4; // relative to its lenght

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
        
        // Speed pars
        this.speed = map(this.size, Fish.defaultSizeMin, Fish.defaultSizeMax, 3.2,  1.5);
        this.minSpeed = this.speed;
        this.maxSpeed = 2.5*this.speed;
        
        // Turn pars
        this.angularVelocity = 0;
        this.turnChangeRate = 0.005;
        this.maxTurnSpeed = 2;
        this.maxBendAngle = Fish.maxBendAngle;
        this.orbitDir = random() < 0.5 ? 1 : -1;
        this.orbitRadius = random(55, 95);

        // Swim Pars
        this.swimPhase = random(TWO_PI);
        this.swimFreq = random(0.2, 0.25); // radians per frame
        this.swimAmp = this.size * 2;   // max wave amplitude near the tail
        this.swimDecay = 1;

        // Body pars
        this.headStartPoint = Fish.headStartPoint
        this.bodyCurvatureDecayPower = Fish.bodyCurvatureDecayPower
        this.thickness = Fish.thickness

        this.segments = []
        this.permieterLeft = []
        this.permieterRight = []
        this.numSegments = Fish.numSegments;
        this.segmentSeparation = Fish.segmentSeparation;
        this.endSegmentScale = Fish.endSegmentScale;
        const stepSpacing = this.segmentSeparation*this.size;

        for (var s=1; s<=this.numSegments; s++){
            const offset = p5.Vector.fromAngle(this.angle + PI, stepSpacing * s);
            const segmentPos = p5.Vector.add(this.position, offset);

            const progress = s / this.numSegments; // 0 -> 1 from front to tail
            const segmentSize = lerp(0.85, this.endSegmentScale, progress);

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

    perpendicular = (value) => createVector(-value.y, value.x);

    buildPerimeter() {
        for (var s=0; s<this.numSegments; s++){
            const previous = Math.max(0, s - 1);
            const next = Math.min(this.numSegments - 1, s + 1);
            const tangent = p5.Vector.normalize(
                p5.Vector.sub(this.segments[previous].position, this.segments[next].position),
                p5.Vector.fromAngle(this.angle),
            );
            const normal = this.perpendicular(tangent);

            const halfWidth = this.widthAt(s);

            const left = p5.Vector.add(
                this.segments[s].position,
                // p5.Vector.add(this.segments[s].position, p5.Vector.mult(normal, wave)),
                p5.Vector.mult(normal, halfWidth)
            );
            const right = p5.Vector.add(
                this.segments[s].position,
                // p5.Vector.add(this.segments[s].position, p5.Vector.mult(normal, wave)),
                p5.Vector.mult(normal, -halfWidth)
            );

            this.permieterLeft[s] = left;
            this.permieterRight[s] = right;

            // vertex(right.x, right.y);

        }
    }

    draw() {
        this.buildPerimeter();
        // this.drawShadows()
        this.drawPectoralFins();
        this.drawPelvicFins();
        this.drawMainBody();
        this.drawTail();
        // this.drawHead();
        // this.drawSpine()
    }

    drawHead() {
        const headForward = p5.Vector.normalize(
            p5.Vector.sub(this.segments[0].position, this.segments[1].position),
            p5.Vector.fromAngle(this.angle),
        );
        const headNormal = this.perpendicular(headForward);
        const noseCenter = p5.Vector.add(this.segments[0].position, p5.Vector.mult(headForward, 4));
        const noseHalfWidth = this.widthAt(0) * 0.4;
        const noseLeft = p5.Vector.add(noseCenter, p5.Vector.mult(headNormal, noseHalfWidth));
        const noseRight = p5.Vector.add(noseCenter, p5.Vector.mult(headNormal, -noseHalfWidth));

        push();
        strokeWeight(0);
        fill(this.fillColor)
        beginShape(TRIANGLES);
        vertex(this.permieterLeft[0].x, this.permieterLeft[0].y);
        vertex(noseLeft.x, noseLeft.y);
        vertex(noseRight.x, noseRight.y);

        vertex(this.permieterLeft[0].x, this.permieterLeft[0].y);
        vertex(noseRight.x, noseRight.y);
        vertex(this.permieterRight[0].x, this.permieterRight[0].y);
        endShape();

        pop();
    }

    drawMainBody() {
        push();
        strokeWeight(0);
        fill(this.fillColor);
        beginShape(QUADS)

        for (var s=0; s<this.numSegments; s++){
            const previous = Math.max(0, s - 1);

            vertex(this.permieterLeft[s].x, this.permieterLeft[s].y);
            vertex(this.permieterRight[s].x, this.permieterRight[s].y);
            vertex(this.permieterRight[previous].x, this.permieterRight[previous].y);
            vertex(this.permieterLeft[previous].x, this.permieterLeft[previous].y);
        }
        endShape()
        pop();
    }

    drawSpine() {
        push()
        for (var s=0; s<this.numSegments; s++){
            beginShape(LINES)
            const next = Math.min(this.numSegments-1, s+1);
            vertex(this.segments[s].position.x, this.segments[s].position.y);
            vertex(this.segments[next].position.x, this.segments[next].position.y);
            endShape()
            fill(0, 0, 0);
            circle(this.segments[s].position.x, this.segments[s].position.y, 2);
        }
        pop()
    }

    drawTail() {
        const tailNode = this.numSegments - 1;

        const tailForward = p5.Vector.normalize(
            p5.Vector.sub(this.segments[tailNode - 1].position, this.segments[tailNode].position),
        );
        const tailNormal = this.perpendicular(tailForward);
        const tailBackward = p5.Vector.mult(tailForward, -1);
        const tailSpread = 8*this.size * (0.58 + 0.08 * Math.sin(this.swimPhase - 0.8));
        const upperFin = p5.Vector.add(
            p5.Vector.add(this.segments[tailNode].position, p5.Vector.mult(tailBackward, this.size * 10.38)),
            p5.Vector.mult(tailNormal, tailSpread),
        );
        const lowerFin = p5.Vector.add(
            p5.Vector.add(this.segments[tailNode].position, p5.Vector.mult(tailBackward, this.size * 10.38)),
            p5.Vector.mult(tailNormal, -tailSpread),
        );
        const tailNotch = p5.Vector.add(
            this.segments[tailNode].position,
            p5.Vector.mult(tailBackward, this.size * 7.6),
        );

        
        push();
        fill(this.fillColor)
        noStroke()
        // strokeWeight(1)
        beginShape(TRIANGLES);
        vertex(this.segments[tailNode].position.x, this.segments[tailNode].position.y);
        vertex(upperFin.x, upperFin.y)
        vertex(tailNotch.x, tailNotch.y)
        
        vertex(this.segments[tailNode].position.x, this.segments[tailNode].position.y);
        vertex(tailNotch.x, tailNotch.y)
        vertex(lowerFin.x, lowerFin.y)
        endShape();
        pop();
    }

    drawPectoralFins() {
        this.drawFins(Fish.pectoralFinsPos, Fish.pectoralFinsWidth, Fish.pectoralFinsHeight*this.size);
    }

    drawPelvicFins() {
        this.drawFins(Fish.pelvicFinsPos, Fish.pelvicFinsWidth, Fish.pelvicFinsHeight*this.size);
    }

    drawFins(pos, width, height) {
        const pectoralFinsStartIndex = parseInt(this.numSegments * pos);
        const pectoralFinsEndIndex = Math.min(
            this.numSegments - 1,
            parseInt(pectoralFinsStartIndex + this.numSegments * width)
        );

        const tangent = p5.Vector.normalize(
            p5.Vector.sub(this.permieterLeft[pectoralFinsStartIndex], this.permieterLeft[pectoralFinsEndIndex]),
            p5.Vector.fromAngle(this.angle),
        );
        const normal = this.perpendicular(tangent);

        const pectoralFinHalfPoint = parseInt((pectoralFinsEndIndex-pectoralFinsStartIndex)/2+pectoralFinsStartIndex)
        const pectoralFinsRightPoint = p5.Vector.add(this.permieterLeft[pectoralFinHalfPoint], p5.Vector.mult(normal, height));
        const pectoralFinsLeftPoint = p5.Vector.add(this.permieterRight[pectoralFinHalfPoint], p5.Vector.mult(normal, -height));
        // const pectoralFinsPoint = p5.Vector.add(this.segments[pectoralFinHalfPoint].position, p5.Vector.mult(normal, 20));

        push();
        strokeWeight(0);
        fill(
            this.fillColor.levels[0],
            this.fillColor.levels[1],
            this.fillColor.levels[2],
            255 * 0.8,
        );
        beginShape(QUADS);
        // Right
        vertex(this.permieterLeft[pectoralFinsStartIndex].x, this.permieterLeft[pectoralFinsStartIndex].y)
        vertex(this.permieterRight[pectoralFinHalfPoint].x, this.permieterRight[pectoralFinHalfPoint].y)
        vertex(this.permieterLeft[pectoralFinsEndIndex].x, this.permieterLeft[pectoralFinsEndIndex].y)
        vertex(pectoralFinsRightPoint.x, pectoralFinsRightPoint.y)
        
        // // Left
        vertex(this.permieterRight[pectoralFinsStartIndex].x, this.permieterRight[pectoralFinsStartIndex].y)
        vertex(this.permieterLeft[pectoralFinHalfPoint].x, this.permieterLeft[pectoralFinHalfPoint].y)
        vertex(this.permieterRight[pectoralFinsEndIndex].x, this.permieterRight[pectoralFinsEndIndex].y)
        vertex(pectoralFinsLeftPoint.x, pectoralFinsLeftPoint.y)

        endShape();
        pop();

    }

    widthAt(i) {
        const x = constrain((i)/this.numSegments, 0, 1);
        if (x < 0 || x >= 1) return 0;
        const t = lerp(0.01, 1, x);

        const profile = this.thickness * pow(t, this.headStartPoint) * pow(1 - t, this.bodyCurvatureDecayPower);
        return profile * Math.pow(this.size,1.1); // Bigger fish are more round than small ones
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
            // this.angularVelocity += random(-this.turnChangeRate * 0.2, this.turnChangeRate * 0.2);
            // this.angularVelocity = constrain(this.angularVelocity, -this.maxTurnSpeed, this.maxTurnSpeed);
            // this.angularVelocity *= 0.92;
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
        const maxFrameTurn = this.maxTurnSpeed;
        const clampedTurn = constrain(this.wrapAngle(this.angle - startAngle), -maxFrameTurn, maxFrameTurn);
        this.angle = startAngle + clampedTurn;

        const currentSpeed = this.speed * orbitSpeedMult * lerp(1.0, 0.75, turnRatio);
        const velocity = p5.Vector.fromAngle(this.angle, currentSpeed);
        this.position.add(velocity);

        // Swimming cycle depending on current speed
        const speedSwimMult = currentSpeed / (
            Math.max(this.minSpeed, 0.001) * this.size
        );
        this.swimPhase += this.swimFreq * speedSwimMult;

        let leaderPos = this.position;
        let leaderAngle = this.angle;
        for (let s = 0; s < this.numSegments; s++) {
            const seg = this.segments[s];

            // 0 near head -> 1 at tail; squaring keeps the head much calmer than the tail
            const spineRatio = pow((s + 1) / this.numSegments,this.swimDecay);
            const waveEnvelope = spineRatio;

            // Wave travels backward along the spine as swimPhase increases
            const waveOffsetMag = 
                sin(this.swimPhase - s * 0.5) * 
                this.swimAmp * waveEnvelope * pow(speedSwimMult,0.5);

            // Perpendicular vector to the current heading
            const tangent = p5.Vector.normalize(
                p5.Vector.sub(leaderPos, this.segments[s].position),
                p5.Vector.fromAngle(leaderAngle),
            );
            const normal = this.perpendicular(tangent);
            const waveTarget = p5.Vector.add(leaderPos, p5.Vector.mult(normal, waveOffsetMag));
            seg.update(
                waveTarget,
                this.segmentSeparation*this.size,
                leaderAngle,
                this.maxBendAngle
            );

            leaderPos = seg.position;
            leaderAngle = seg.angle;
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

    orbitOrSeek(targetPos, orbitRadius = 450, orbitDir = 1, turnStrength = 0.08) {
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