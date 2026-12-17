//

import {registerNumberFormat} from "../register";


registerNumberFormat("art-x-zphfn", {
  radix: 12,
  numerals: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "↊", "↋"],
  symbols: {
    decimal: "·",
    group: " ",
    minus: "−",
    plus: "+",
    infinity: "∞",
    nan: "NaN"
  },
  grouping: {
    primaryLength: 3,
    secondaryLength: 3,
    minimumLength: 1
  },
  defaultMaximumFractionLength: 3
});
