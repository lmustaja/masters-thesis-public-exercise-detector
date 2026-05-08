"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_child_process_1 = require("node:child_process");
(0, node_child_process_1.exec)("eslint", (err, stdout) => {
    console.log("running exec eslint...");
    if (err) {
        return console.error(err.message);
    }
    console.log("eslint done!");
});
