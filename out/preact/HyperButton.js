"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.HyperButton = void 0;
const Button_tsx_1 = require("./Button.tsx");
const hooks_1 = require("preact/hooks");
const preact_1 = require("preact");
class HyperButton extends Button_tsx_1.Button {
  constructor() {
    super();
  }
  render(props, state, context) {
    let href = state['href'];
    this.onClick = () => {
      window.location = href;
    };
    return super.render();
  }
}
exports.HyperButton = HyperButton;
//# sourceMappingURL=HyperButton.js.map
