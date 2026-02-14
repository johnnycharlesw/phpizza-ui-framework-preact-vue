"use strict";

import { jsx as _jsx } from "preact/jsx-runtime";
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Button = void 0;
const preact_1 = require("preact");
const hooks_1 = require("preact/hooks");
class Button extends preact_1.Component {
  constructor() {
    super();
  }
  onClick() {}
  render(props, state, context) {
    let content = (0, hooks_1.useRef)(null);
    return _jsx("button", {
      class: "btn",
      onclick: "this.onClick",
      children: content.current?.innerHTML
    });
  }
}
exports.Button = Button;
//# sourceMappingURL=Button.js.map
