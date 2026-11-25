import {Fish} from './fish.js';

export class Pond{
    static defaultNumFish = 20;
    static defaultWaterColor = [62, 145, 125];

    constructor(pond_width, pond_height){
        this.numFish = Pond.defaultNumFish;
        this.size = createVector(
            pond_width,
            pond_height,
        );
        this.fish = []
        this.waterColor = color(
            Pond.defaultWaterColor[0],
            Pond.defaultWaterColor[1],
            Pond.defaultWaterColor[2],
        );

        this.intializePond();
    }

    intializePond() {
        this.intializeFish();
    }

    intializeFish() {
        for (var n=0; n<this.numFish; n++) {
            this.fish.push(new Fish(this.size.x, this.size.y));
        }
    }

    draw() {
        background(this.waterColor);
        this.drawFish();
    }

    update() {
        this.updateFish();
    }

    drawFish() {
        for (var n=0; n<20; n++) {
            this.fish[n].draw();
        }
    }

    updateFish() {
        for (var n=0; n<20; n++) {
            this.fish[n].update();
        }
    }

}