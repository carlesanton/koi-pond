import {FPS} from './lib/JSGenerativeArtTools/fps/fps.js';
import { Recorder } from './lib/JSGenerativeArtTools/record/record.js';
import {intialize_toolbar} from './toolbar.js';
import {scaleCanvasToFit, prepareP5Js} from './lib/JSGenerativeArtTools/utils.js';
import {Pond} from './pond/pond.js';

export const defaultCanvasWidth = 1280;
export const defaultCanvasHeight = 720;
export const defaultArtworkSeed = -1;
export const defaultFPS = 30;

let artworkWidth;
let artworkHeight;
export let artwork_seed;

export let fps;
export let recorder;
let inputs;
let SizeInputs;

let canvas;
export let pond;
let myFont;

function preload() {
    artwork_seed = prepareP5Js(defaultArtworkSeed);
    myFont = loadFont('./fonts/PixelifySans-Medium.ttf');
}

function setup() {
    recorder = new Recorder()
    fps = new FPS()
    fps.setFPS(defaultFPS)
    pond = new Pond(defaultCanvasWidth, defaultCanvasHeight);

    inputs = intialize_toolbar();
    SizeInputs = inputs.sizeInputs;

    recorder.setSketchFPSMethod(() => {return fps.getFPS()})

    artworkWidth = parseInt(SizeInputs['artworkWidth'].value);
    artworkHeight = parseInt(SizeInputs['artworkHeight'].value);

    // Create Canvas
    canvas = createCanvas(artworkWidth, artworkHeight, WEBGL);

    // Move Canvas to canvas-wrapper div
    canvas.parent("canvas-wrapper");
    scaleCanvasToFit(canvas, artworkHeight, artworkWidth)

    textFont(myFont);
    fps.setFillColor([255, 255, 255]);

    // Mouse Clicked methods
    canvas.mousePressed(mousePressed)
    canvas.mouseReleased(mouseReleased)
}

function draw() {
    clear();

    pond.draw();
    pond.update();
    if (fps.isDisplayEnabled()) {
        fps.calculateFPS(millis());
        fps.displayFPS(artworkWidth/2, -artworkHeight/2);
    }
}

export function applyUIChanges(){
    artworkWidth = parseInt(SizeInputs['artworkWidth'].value);
    artworkHeight = parseInt(SizeInputs['artworkHeight'].value);
    console.log('SizeInputs', SizeInputs['artworkWidth'].value)
    console.log('artworkWidth', artworkWidth)
    // Update canvas size
    scaleCanvasToFit(canvas, artworkHeight, artworkWidth);

    // initializeCanvas(img);
}

function windowResized() {
    scaleCanvasToFit(canvas, artworkHeight, artworkWidth);
}

export function flipSize(){
    // Set input seed to current seed
    const oldArtworkWidth = SizeInputs['artworkWidth'].value;
    const oldArtworkHeight = SizeInputs['artworkHeight'].value;

    artworkWidth = oldArtworkHeight;
    artworkHeight = oldArtworkWidth;

    SizeInputs['artworkWidth'].value = artworkWidth;
    SizeInputs['artworkHeight'].value = artworkHeight;

    // Update slider aswell by sending input event
    var event = new Event('input');
    SizeInputs['artworkWidth'].dispatchEvent(event);
    SizeInputs['artworkHeight'].dispatchEvent(event);

    applyUIChanges();
}

function mousePressed() {
    pond.setSearchMouse(true);
}
function mouseReleased() {
    pond.setSearchMouse(false);
}

window.preload = preload
window.setup = setup
window.draw = draw
window.windowResized = windowResized
