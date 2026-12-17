/* eslint-disable no-useless-computed-key */

import {convertInterslavicCyrillicToLatin} from "/source/intl/util/isv";
import {convertMessages} from "/source/module";
import type {MessageInventory} from "/source/module/message";


export const builtinMessageInventory = {
  ["ja"]: require("./ja.yml"),
  ["en"]: require("./en.yml"),
  ["eo"]: require("./eo.yml"),
  ["isv-Cyrl"]: require("./isv.yml"),
  ["isv-Latn"]: convertMessages(require("./isv.yml"), convertInterslavicCyrillicToLatin),
  ["art-x-zphfn"]: require("./art-x-zphfn.yml")
} as MessageInventory;
