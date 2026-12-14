//

import {registerPluralRule} from "../register";


registerPluralRule("eo", {
  categories: {
    cardinal: ["one", "other"],
    ordinal: ["other"]
  },
  select: (number: number, ordinal: boolean) => {
    if (!ordinal) {
      return (number === 1) ? "one" : "other";
    } else {
      return "other";
    }
  }
});
