import { 
    create_number_input_slider_and_number,
    create_daisyui_expandable_card,
} from '../lib/JSGenerativeArtTools/ui.js'
import {Fish} from './fish.js';

export class Pond{
    static defaultNumFish = 1;
    static defaultWaterColor = [185, 200, 208];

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
        this.mousePostion = createVector(
            mouseX - this.size.x / 2,
            mouseY - this.size.y / 2,
        )

        this.searchMouse = false;

        this.intializePond();
    }

    intializePond() {
        this.intializeFish();
    }

    intializeFish() {
        for (var n=0; n<this.numFish; n++) {
            // this.fish.push(new Fish(this.size.x, this.size.y));
            console.log('this.size', this.size)
            this.addFish()
            // this.fish.push(new Fish(1, 1));
        }
    }

    addFish() {
        console.log('this.size', this.size)
        this.fish.push(new Fish(this.size.x, this.size.y));
    }

    deleteFish() {
        this.fish.pop();
    }

    // Draw Methods
    draw() {
        background(this.waterColor);
        // this.drawFishShadows();
        this.drawFish();
        this.drawWater();
        // this.drawCursor()
    }

    drawCursor() {
        circle(this.mousePostion.x, this.mousePostion.y, 10)
    }

    drawFishShadows() {
        for (var n=0; n<this.numFish; n++) {
            this.fish[n].drawShadows();
        }
    }

    drawFish() {
        for (var n=0; n<this.fish.length; n++) {
            this.fish[n].draw();
        }
    }

    drawWater() {
        return;
    }

    // Update Methods
    updateFish() {
        for (var n=0; n<this.fish.length; n++) {
            this.fish[n].update(this.mousePostion, this.searchMouse);
        }
    }

    updateMousePos() {
        this.mousePostion = createVector(
            mouseX - this.size.x / 2,
            mouseY - this.size.y / 2,
        )
    }

    update() {
        this.updateFish();
        this.updateMousePos();
    }

    setSearchMouse(searchMouse) {
        this.searchMouse = searchMouse
    }

    setNumFish(newNumFish) {
        while(this.numFish<newNumFish) { // Add as many fish as needed
            this.addFish();
            this.numFish++;
        }
        while(this.numFish>newNumFish) { // Remove as many fish as needed
            this.deleteFish();
            this.numFish--;
        }
    }


    createSettingsCard() {
        const elements_dict = {};

        // Create Main Card
        const card = create_daisyui_expandable_card('PondSettings', 'Pond');
        const cardBody = card.getElementsByClassName('collapse-content')[0];

        // Add input fields and labels
        // Pixel Size
        const numFish = create_number_input_slider_and_number(
            'NumFish',
            'Number of Fish',
            this.numFish,
            0,
            150,
            (value) => this.setNumFish(value),
        );
        elements_dict['numFish'] = numFish.getElementsByTagName('input')[0];

        cardBody.appendChild(numFish);

        elements_dict['main-toolbar'] = card;
        this.PCInputs = elements_dict;
        return elements_dict;
    }


}