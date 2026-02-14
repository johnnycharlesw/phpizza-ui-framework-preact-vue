import {Button} from './Button.tsx';
import { useRef } from 'preact/hooks';
import {h, render, Component, RenderableProps} from 'preact';

export class HyperButton extends Button {
    constructor(){
        super();
        
    }

    render(props: RenderableProps<HyperButton>, state: any, context: any){
        let href=state['href'];
        this.onClick = () => {
            window.location = href;
        }
        return super.render();
    }
}