import {
    create_number_input_slider_and_number,
    create_daisyui_expandable_card,
    create_button,
    createSmallBreak,
} from './lib/JSGenerativeArtTools/ui.js'
import {
    defaultCanvasWidth,
    defaultCanvasHeight,
    applyUIChanges,
    flipSize,
    fps,
    recorder,
    pond,
    // updateArtworkSettings,
} from './sketch.js'

function createSizeSettingsCard() {
    var elements_dict = {};

    // Create Main Card
    const card = create_daisyui_expandable_card('sizeSettings', 'Size');
    const cardBody = card.getElementsByClassName('collapse-content')[0]
    
    const width = create_number_input_slider_and_number(
        'artworkWidth',
        'Width',
        defaultCanvasWidth,
        10,
        4000,
        () => {},
    );
    elements_dict['artworkWidth'] = width.getElementsByTagName('input')[0];

    const changeOrientation = create_button('Flip Orientation', () => { flipSize(); }, '', 'xs')
    elements_dict['changeOrientation'] = changeOrientation.getElementsByTagName('button')[0];

    const height = create_number_input_slider_and_number(
        'artworkHeight',
        'Height',
        defaultCanvasHeight,
        10,
        4000,
        () => {},
    );
    elements_dict['artworkHeight'] = height.getElementsByTagName('input')[0];

    // Buttons
    const applyChangesButton = create_button('Apply Changes', () => { applyUIChanges(); }, '', 'sm');

    cardBody.appendChild(width);
    cardBody.appendChild(changeOrientation);
    cardBody.appendChild(height);
    
    cardBody.appendChild(createSmallBreak('20px'));
    cardBody.appendChild(applyChangesButton);

    elements_dict['main-toolbar'] = card;

    return elements_dict;
}

function intialize_toolbar(){
    var elements_dict = {}
    toolbar = document.getElementById('toolbar');

    // Size Settings UI
    var SizeInputs = createSizeSettingsCard();
    SizeInputs['main-toolbar'].querySelector('input[type="checkbox"]').checked = false
    toolbar.appendChild(SizeInputs['main-toolbar']);
    elements_dict['sizeInputs'] = SizeInputs;

    // Recorder UI
    var pondInputs = pond.createSettingsCard();
    pondInputs['main-toolbar'].querySelector('input[type="checkbox"]').checked = false
    toolbar.appendChild(pondInputs['main-toolbar']);
    elements_dict['pondInputs'] = pondInputs;

    // Recorder UI
    var recorderInputs = recorder.createSettingsCard();
    recorderInputs['main-toolbar'].querySelector('input[type="checkbox"]').checked = false
    toolbar.appendChild(recorderInputs['main-toolbar']);
    elements_dict['recorderInputs'] = recorderInputs;

    // FPS
    var FPSInputs = fps.createFPSSettingsCard();
    FPSInputs['main-toolbar'].querySelector('input[type="checkbox"]').checked = false
    toolbar.appendChild(FPSInputs['main-toolbar']);
    elements_dict['fpsInputs'] = FPSInputs;

    elements_dict['toolbar'] = toolbar;
    // toolbar.style.display = "none" // to hide toolbar

    return elements_dict;

  }

export {
    intialize_toolbar,
}