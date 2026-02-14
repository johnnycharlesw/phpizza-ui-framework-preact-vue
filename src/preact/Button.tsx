import {h, render, Component, RenderableProps} from 'preact';
import { useRef } from 'preact/hooks';

export class Button extends Component {
    constructor() {
        super();
    }
    onClick(){}
    render(props: RenderableProps<Button>, state: any, context: any) {
        let content = useRef<HTMLButtonElement>(null);
        return (
            <button class="btn" onclick="this.onClick">{content.current?.innerHTML}</button>
        );
    }
}