//

import {registerNumberFormat} from "../register";


registerNumberFormat("art-x-zphfn", {
  radix: 12,
  numerals: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "↊", "↋"],
  symbols: {
    decimal: "·",
    group: " ",
    minus: "−",
    plus: "+"
  },
  grouping: {
    primaryLength: 3
  }
});
