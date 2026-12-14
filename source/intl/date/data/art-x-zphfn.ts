//

import {registerDateFormat} from "../register";


registerDateFormat("art-x-zphfn", {
  weekday: {
    long: "7_1_2_3_4_5_6".split("_"),
    short: null,
    minimal: null
  },
  month: {
    long: "К_Г_Х_Ҕ_Т_Д_С_З_П_Б_Ф_В".split("_"),
    short: null
  }
});