# DFAB OneERP FR63 — Assistant question bank

Generated from the actual ERP menu and command definitions: **187 configured destinations, 30 menu groups, 3386 question examples.**

These are reference examples, not hard-coded answers or independent permission grants. The runtime regenerates examples from the signed-in user’s permitted pages, current readable sources and allowed draft forms. The offline bank includes all configured destinations and is for developer review. Some pages require the existing report UI, and conditional record sources are available only when their live adapters and permissions permit. Example names, values and grades are illustrative. Never fabricate real ERP values.

Direct source examples cover 75 statically registered readable pages; draft examples cover 58 configured transaction forms.

| # | Example question | Expected intent / verification |
|---:|---|---|
| 1 | Good morning | chat: greet briefly |
| 2 | What can you do? | chat: describe supported capabilities |
| 3 | What is stainless steel? | chat: answer general knowledge without claiming ERP facts |
| 4 | Search Google for stainless steel properties | public search: confirm public query |
| 5 | What is the product code of SS316? | live Product Master lookup; never invent a code |
| 6 | I received a new enquiry. Where should I add it? | chat: propose an authorized enquiry form |
| 7 | Yes, open it | accept the pending local offer only |
| 8 | No, not now | decline pending offer |
| 9 | What about yesterday? | reuse last verified read filters |
| 10 | Show them | reuse last verified read filters |
| 11 | Third one | resolve current list or remembered results |
| 12 | Click third row | open third visible record |
| 13 | Open it | resolve prior row or destination |
| 14 | Next page | paginate current table |
| 15 | Go to page five | paginate current table |
| 16 | Search ABB | search current table |
| 17 | Clear search | clear current table search |
| 18 | Open notifications | open existing notification drawer |
| 19 | Read my pending tasks | read authorized assigned tasks |
| 20 | Open chat | show typing interface |
| 21 | Close chat | hide typing interface |
| 22 | OK bye | stop listening and clear session |
| 23 | What should I do next? | guide from current verified workflow state |
| 24 | Read this screen | read visible authorized controls and data |
| 25 | Click Edit | edit only an unambiguous accessible record |
| 26 | Print this | use existing print workflow |
| 27 | Save this | use validated save and confirmation |
| 28 | Approve this | use existing approval and confirmation |
| 29 | Good afternoon | chat: greet briefly |
| 30 | Good evening | chat: greet briefly |
| 31 | How are you? | chat: respond naturally |
| 32 | Thank you | chat: acknowledge |
| 33 | Who are you? | chat: describe DFAB assistant |
| 34 | What is the HSN code of SS316L? | live Product Master lookup; preserve grade exactly |
| 35 | What is the stock UOM of this product? | read the verified product or ask which code |
| 36 | Read third row | read third visible record |
| 37 | Edit second row | edit second visible record if permitted |
| 38 | Open second result | select previous verified search result |
| 39 | Previous page | paginate current table |
| 40 | Go to the second page in the list | paginate current table |
| 41 | Which page am I on? | read current page and pagination |
| 42 | Close this page | use existing Close or Back control |
| 43 | Search everywhere for ABB | use authorized global ERP search |
| 44 | Scroll down | scroll active page or panel |
| 45 | Scroll to top | scroll active page or panel |
| 46 | Close notifications | close notification drawer |
| 47 | Open pending tasks | open task drawer |
| 48 | Close pending tasks | close task drawer |
| 49 | Open Fetch | open Fetch on editable document |
| 50 | Select source item 1 | select visible Fetch source row |
| 51 | Fetch selected items | invoke existing Fetch action and safeguards |
| 52 | Close Fetch | close Fetch dialog |
| 53 | Generate report | use existing report generation |
| 54 | Export report as CSV | use export control only if permitted |
| 55 | Print report | use existing report print |
| 56 | Full screen | request browser fullscreen |
| 57 | Exit full screen | exit fullscreen |
| 58 | What controls are available here? | inspect current permitted screen |
| 59 | How many visible rows? | inspect current table |
| 60 | Read value of Product Description | inspect exact visible field |
| 61 | Clear Product Description field | clear only optional editable field |
| 62 | Select type | focus exact dropdown |
| 63 | Select type as Fabricated | set explicitly named option only if available |
| 64 | Type ABC-001 in search | fill existing search with supplied value |
| 65 | Add line item | add an item using the existing editable form |
| 66 | Set line 2 quantity to 20 | change only explicitly requested line and value |
| 67 | Open Items | open existing document section |
| 68 | Open Workflow | open workflow tab |
| 69 | Add Process | use existing editable Route Card operation control |
| 70 | Back to register | use existing document Back control |
| 71 | Give me today’s ERP summary | summarize authorized directly readable transactions |
| 72 | How many are there? | reuse last verified read scope |
| 73 | What is the total amount? | sum only verified amounts in matching read scope |
| 74 | Explain the ERP workflow | describe configured stages, not live status |
| 75 | Did any enquiry email arrive today? | check authorized Enquiry Mail, not sales document dates |
| 76 | What did I ask before? | recall the previous question in this session |
| 77 | Stop | cancel active response; keep microphone available |
| 78 | Stop speaking | cancel playback; keep listening |
| 79 | Can you repeat your last answer? | use verified session context only; do not invent details |
| 80 | I have just received an RFQ. Where should I enter it? | offer Sales Enquiries draft if authorized |
| 81 | Yeah go ahead | accept the pending verified offer only |
| 82 | Do not open it | decline pending offer |
| 83 | Can you open the third one in this list? | select third visible row or remembered search result |
| 84 | Which one is selected? | inspect current selection without guessing |
| 85 | Go two pages forward | use current pagination if supported; otherwise ask for target page |
| 86 | Take me back to the previous screen | use existing navigation and unsaved-change safeguards |
| 87 | Is there anything pending for me today? | read own task inbox with actual status |
| 88 | What is the difference between SS316 and SS316L? | general explanation; do not assume company stock |
| 89 | What is our product code for stainless steel 316? | query authorized Product Master; distinguish grades |
| 90 | Find the vendor with this name | use exact supplied name and search authorized records |
| 91 | What is the next step after this document? | use configured workflow and current verified status |
| 92 | Can I fetch items from this order? | inspect configured Fetch sources and current eligibility |
| 93 | Has this document been approved? | read verified record status; do not change status |
| 94 | Why is this record not editable? | inspect current permissions and state; do not bypass controls |
| 95 | Show all matching codes, not just one | use previous verified product results |
| 96 | Can you look that up online? | confirm explicit public query; never send private ERP data |
| 97 | How do I cancel this form without saving? | use existing Close or Back and unsaved-change confirmation |
| 98 | Open Products | expand menu Masters/Products |
| 99 | Close Products | collapse menu Masters/Products |
| 100 | Show me the Products section | expand menu Masters/Products |
| 101 | Hide the Products menu | collapse menu Masters/Products |
| 102 | Open Accounts | expand menu Masters/Accounts |
| 103 | Close Accounts | collapse menu Masters/Accounts |
| 104 | Show me the Accounts section | expand menu Masters/Accounts |
| 105 | Hide the Accounts menu | collapse menu Masters/Accounts |
| 106 | Open Production Masters | expand menu Masters/Production Masters |
| 107 | Close Production Masters | collapse menu Masters/Production Masters |
| 108 | Show me the Production Masters section | expand menu Masters/Production Masters |
| 109 | Hide the Production Masters menu | collapse menu Masters/Production Masters |
| 110 | Open Other Masters | expand menu Masters/Other Masters |
| 111 | Close Other Masters | collapse menu Masters/Other Masters |
| 112 | Show me the Other Masters section | expand menu Masters/Other Masters |
| 113 | Hide the Other Masters menu | collapse menu Masters/Other Masters |
| 114 | Open Masters | expand menu Masters |
| 115 | Close Masters | collapse menu Masters |
| 116 | Show me the Masters section | expand menu Masters |
| 117 | Hide the Masters menu | collapse menu Masters |
| 118 | Open Purchase | expand menu Transactions/Purchase |
| 119 | Close Purchase | collapse menu Transactions/Purchase |
| 120 | Show me the Purchase section | expand menu Transactions/Purchase |
| 121 | Hide the Purchase menu | collapse menu Transactions/Purchase |
| 122 | Open Marketing | expand menu Transactions/Marketing |
| 123 | Close Marketing | collapse menu Transactions/Marketing |
| 124 | Show me the Marketing section | expand menu Transactions/Marketing |
| 125 | Hide the Marketing menu | collapse menu Transactions/Marketing |
| 126 | Open Sales | expand menu Transactions/Sales |
| 127 | Close Sales | collapse menu Transactions/Sales |
| 128 | Show me the Sales section | expand menu Transactions/Sales |
| 129 | Hide the Sales menu | collapse menu Transactions/Sales |
| 130 | Open Stores | expand menu Transactions/Stores |
| 131 | Close Stores | collapse menu Transactions/Stores |
| 132 | Show me the Stores section | expand menu Transactions/Stores |
| 133 | Hide the Stores menu | collapse menu Transactions/Stores |
| 134 | Open Quality Control | expand menu Transactions/Quality Control |
| 135 | Close Quality Control | collapse menu Transactions/Quality Control |
| 136 | Show me the Quality Control section | expand menu Transactions/Quality Control |
| 137 | Hide the Quality Control menu | collapse menu Transactions/Quality Control |
| 138 | Open Production Transactions | expand menu Transactions/Production Transactions |
| 139 | Close Production Transactions | collapse menu Transactions/Production Transactions |
| 140 | Show me the Production Transactions section | expand menu Transactions/Production Transactions |
| 141 | Hide the Production Transactions menu | collapse menu Transactions/Production Transactions |
| 142 | Open Approvals | expand menu Transactions/Approvals |
| 143 | Close Approvals | collapse menu Transactions/Approvals |
| 144 | Show me the Approvals section | expand menu Transactions/Approvals |
| 145 | Hide the Approvals menu | collapse menu Transactions/Approvals |
| 146 | Open Payments | expand menu Transactions/Payments |
| 147 | Close Payments | collapse menu Transactions/Payments |
| 148 | Show me the Payments section | expand menu Transactions/Payments |
| 149 | Hide the Payments menu | collapse menu Transactions/Payments |
| 150 | Open Planning | expand menu Transactions/Planning |
| 151 | Close Planning | collapse menu Transactions/Planning |
| 152 | Show me the Planning section | expand menu Transactions/Planning |
| 153 | Hide the Planning menu | collapse menu Transactions/Planning |
| 154 | Open Warehouse & QC | expand menu Transactions/Warehouse & QC |
| 155 | Close Warehouse & QC | collapse menu Transactions/Warehouse & QC |
| 156 | Show me the Warehouse & QC section | expand menu Transactions/Warehouse & QC |
| 157 | Hide the Warehouse & QC menu | collapse menu Transactions/Warehouse & QC |
| 158 | Open Additional Operations | expand menu Transactions/Additional Operations |
| 159 | Close Additional Operations | collapse menu Transactions/Additional Operations |
| 160 | Show me the Additional Operations section | expand menu Transactions/Additional Operations |
| 161 | Hide the Additional Operations menu | collapse menu Transactions/Additional Operations |
| 162 | Open Transactions | expand menu Transactions |
| 163 | Close Transactions | collapse menu Transactions |
| 164 | Show me the Transactions section | expand menu Transactions |
| 165 | Hide the Transactions menu | collapse menu Transactions |
| 166 | Open Stores Reports | expand menu Reports/Stores Reports |
| 167 | Close Stores Reports | collapse menu Reports/Stores Reports |
| 168 | Show me the Stores Reports section | expand menu Reports/Stores Reports |
| 169 | Hide the Stores Reports menu | collapse menu Reports/Stores Reports |
| 170 | Open Master Reports | expand menu Reports/Master Reports |
| 171 | Close Master Reports | collapse menu Reports/Master Reports |
| 172 | Show me the Master Reports section | expand menu Reports/Master Reports |
| 173 | Hide the Master Reports menu | collapse menu Reports/Master Reports |
| 174 | Open Purchase Reports | expand menu Reports/Purchase Reports |
| 175 | Close Purchase Reports | collapse menu Reports/Purchase Reports |
| 176 | Show me the Purchase Reports section | expand menu Reports/Purchase Reports |
| 177 | Hide the Purchase Reports menu | collapse menu Reports/Purchase Reports |
| 178 | Open Sales Reports | expand menu Reports/Sales Reports |
| 179 | Close Sales Reports | collapse menu Reports/Sales Reports |
| 180 | Show me the Sales Reports section | expand menu Reports/Sales Reports |
| 181 | Hide the Sales Reports menu | collapse menu Reports/Sales Reports |
| 182 | Open Production Reports | expand menu Reports/Production Reports |
| 183 | Close Production Reports | collapse menu Reports/Production Reports |
| 184 | Show me the Production Reports section | expand menu Reports/Production Reports |
| 185 | Hide the Production Reports menu | collapse menu Reports/Production Reports |
| 186 | Open Quality Reports | expand menu Reports/Quality Reports |
| 187 | Close Quality Reports | collapse menu Reports/Quality Reports |
| 188 | Show me the Quality Reports section | expand menu Reports/Quality Reports |
| 189 | Hide the Quality Reports menu | collapse menu Reports/Quality Reports |
| 190 | Open i-MANTRA Control Reports | expand menu Reports/i-MANTRA Control Reports |
| 191 | Close i-MANTRA Control Reports | collapse menu Reports/i-MANTRA Control Reports |
| 192 | Show me the i-MANTRA Control Reports section | expand menu Reports/i-MANTRA Control Reports |
| 193 | Hide the i-MANTRA Control Reports menu | collapse menu Reports/i-MANTRA Control Reports |
| 194 | Open Reports | expand menu Reports |
| 195 | Close Reports | collapse menu Reports |
| 196 | Show me the Reports section | expand menu Reports |
| 197 | Hide the Reports menu | collapse menu Reports |
| 198 | Open Features | expand menu Features |
| 199 | Close Features | collapse menu Features |
| 200 | Show me the Features section | expand menu Features |
| 201 | Hide the Features menu | collapse menu Features |
| 202 | Open ERP Extensions | expand menu ERP Extensions |
| 203 | Close ERP Extensions | collapse menu ERP Extensions |
| 204 | Show me the ERP Extensions section | expand menu ERP Extensions |
| 205 | Hide the ERP Extensions menu | collapse menu ERP Extensions |
| 206 | Open Application | expand menu System/Application |
| 207 | Close Application | collapse menu System/Application |
| 208 | Show me the Application section | expand menu System/Application |
| 209 | Hide the Application menu | collapse menu System/Application |
| 210 | Open User Administration | expand menu System/User Administration |
| 211 | Close User Administration | collapse menu System/User Administration |
| 212 | Show me the User Administration section | expand menu System/User Administration |
| 213 | Hide the User Administration menu | collapse menu System/User Administration |
| 214 | Open System | expand menu System |
| 215 | Close System | collapse menu System |
| 216 | Show me the System section | expand menu System |
| 217 | Hide the System menu | collapse menu System |
| 218 | Take me to Home | navigate: Home |
| 219 | Could you open Home? | navigate: Home |
| 220 | Where is Home? | chat: exact configured menu path for Home |
| 221 | What is Home? | chat: configured purpose of Home |
| 222 | Please navigate to Home | navigate: Home |
| 223 | Show me where to find Home | chat: configured menu path for Home |
| 224 | Take me to Sales Enquiries | navigate: Sales Enquiries |
| 225 | Could you open Sales Enquiries? | navigate: Sales Enquiries |
| 226 | Where is Sales Enquiries? | chat: exact configured menu path for Sales Enquiries |
| 227 | What is Sales Enquiries? | chat: configured purpose of Sales Enquiries |
| 228 | Please navigate to Sales Enquiries | navigate: Sales Enquiries |
| 229 | Show me where to find Sales Enquiries | chat: configured menu path for Sales Enquiries |
| 230 | How many Sales Enquiries today? | count: Sales Enquiries; date today; use live rows |
| 231 | How many Sales Enquiries yesterday? | count: Sales Enquiries; date yesterday; use live rows |
| 232 | How many Sales Enquiries this month? | count: Sales Enquiries; date this month; use live rows |
| 233 | How many Sales Enquiries last month? | count: Sales Enquiries; date last month; use live rows |
| 234 | Show me Sales Enquiries today? | list: Sales Enquiries; date today; use live rows |
| 235 | Show me Sales Enquiries yesterday? | list: Sales Enquiries; date yesterday; use live rows |
| 236 | Show me Sales Enquiries this month? | list: Sales Enquiries; date this month; use live rows |
| 237 | Show me Sales Enquiries last month? | list: Sales Enquiries; date last month; use live rows |
| 238 | Are there any new Sales Enquiries today? | list: Sales Enquiries; date today; use live rows |
| 239 | Are there any new Sales Enquiries yesterday? | list: Sales Enquiries; date yesterday; use live rows |
| 240 | Are there any new Sales Enquiries this month? | list: Sales Enquiries; date this month; use live rows |
| 241 | Are there any new Sales Enquiries last month? | list: Sales Enquiries; date last month; use live rows |
| 242 | Show pending Sales Enquiries | list: Sales Enquiries; pending status |
| 243 | Did we receive any Sales Enquiries today? | list: Sales Enquiries; verified date today |
| 244 | Show yesterday’s Sales Enquiries | list: Sales Enquiries; date yesterday |
| 245 | List all Sales Enquiries | list: Sales Enquiries; all saved dates |
| 246 | What is the total amount of Sales Enquiries this month? | total: Sales Enquiries; only verified amounts, if available |
| 247 | Find records for ABB in Sales Enquiries | search/list: Sales Enquiries; exact supplied party filter |
| 248 | Where do I enter a new Sales Enquiries? | chat: offer entry for Sales Enquiries; require existing create permission |
| 249 | How do I create Sales Enquiries? | chat: guide the existing form and validation |
| 250 | I need to enter Sales Enquiries; where should I start? | chat: offer authorized entry for Sales Enquiries |
| 251 | Prepare a new Sales Enquiries form | draft: open an unsaved authorized form; no guessed values |
| 252 | What fields are in Sales Enquiries? | chat: configured fields for Sales Enquiries |
| 253 | What tabs are in Sales Enquiries? | chat: configured sections for Sales Enquiries |
| 254 | How do I fill the sections in Sales Enquiries? | chat: describe configured sections and required validation for Sales Enquiries |
| 255 | What comes next after Sales Enquiries? | chat: configured next stages, subject to verified status |
| 256 | Take me to Sales Quotations | navigate: Sales Quotations |
| 257 | Could you open Sales Quotations? | navigate: Sales Quotations |
| 258 | Where is Sales Quotations? | chat: exact configured menu path for Sales Quotations |
| 259 | What is Sales Quotations? | chat: configured purpose of Sales Quotations |
| 260 | Please navigate to Sales Quotations | navigate: Sales Quotations |
| 261 | Show me where to find Sales Quotations | chat: configured menu path for Sales Quotations |
| 262 | How many Sales Quotations today? | count: Sales Quotations; date today; use live rows |
| 263 | How many Sales Quotations yesterday? | count: Sales Quotations; date yesterday; use live rows |
| 264 | How many Sales Quotations this month? | count: Sales Quotations; date this month; use live rows |
| 265 | How many Sales Quotations last month? | count: Sales Quotations; date last month; use live rows |
| 266 | Show me Sales Quotations today? | list: Sales Quotations; date today; use live rows |
| 267 | Show me Sales Quotations yesterday? | list: Sales Quotations; date yesterday; use live rows |
| 268 | Show me Sales Quotations this month? | list: Sales Quotations; date this month; use live rows |
| 269 | Show me Sales Quotations last month? | list: Sales Quotations; date last month; use live rows |
| 270 | Are there any new Sales Quotations today? | list: Sales Quotations; date today; use live rows |
| 271 | Are there any new Sales Quotations yesterday? | list: Sales Quotations; date yesterday; use live rows |
| 272 | Are there any new Sales Quotations this month? | list: Sales Quotations; date this month; use live rows |
| 273 | Are there any new Sales Quotations last month? | list: Sales Quotations; date last month; use live rows |
| 274 | Show pending Sales Quotations | list: Sales Quotations; pending status |
| 275 | Did we receive any Sales Quotations today? | list: Sales Quotations; verified date today |
| 276 | Show yesterday’s Sales Quotations | list: Sales Quotations; date yesterday |
| 277 | List all Sales Quotations | list: Sales Quotations; all saved dates |
| 278 | What is the total amount of Sales Quotations this month? | total: Sales Quotations; only verified amounts, if available |
| 279 | Find records for ABB in Sales Quotations | search/list: Sales Quotations; exact supplied party filter |
| 280 | Where do I enter a new Sales Quotations? | chat: offer entry for Sales Quotations; require existing create permission |
| 281 | How do I create Sales Quotations? | chat: guide the existing form and validation |
| 282 | I need to enter Sales Quotations; where should I start? | chat: offer authorized entry for Sales Quotations |
| 283 | Prepare a new Sales Quotations form | draft: open an unsaved authorized form; no guessed values |
| 284 | What fields are in Sales Quotations? | chat: configured fields for Sales Quotations |
| 285 | What tabs are in Sales Quotations? | chat: configured sections for Sales Quotations |
| 286 | How do I fill the sections in Sales Quotations? | chat: describe configured sections and required validation for Sales Quotations |
| 287 | What can I fetch into Sales Quotations? | chat: configured Fetch sources for Sales Quotations |
| 288 | Which source documents are eligible for Sales Quotations? | chat: configured Fetch sources; eligibility must be checked live |
| 289 | What comes next after Sales Quotations? | chat: configured next stages, subject to verified status |
| 290 | Take me to Sales Orders | navigate: Sales Orders |
| 291 | Could you open Sales Orders? | navigate: Sales Orders |
| 292 | Where is Sales Orders? | chat: exact configured menu path for Sales Orders |
| 293 | What is Sales Orders? | chat: configured purpose of Sales Orders |
| 294 | Please navigate to Sales Orders | navigate: Sales Orders |
| 295 | Show me where to find Sales Orders | chat: configured menu path for Sales Orders |
| 296 | How many Sales Orders today? | count: Sales Orders; date today; use live rows |
| 297 | How many Sales Orders yesterday? | count: Sales Orders; date yesterday; use live rows |
| 298 | How many Sales Orders this month? | count: Sales Orders; date this month; use live rows |
| 299 | How many Sales Orders last month? | count: Sales Orders; date last month; use live rows |
| 300 | Show me Sales Orders today? | list: Sales Orders; date today; use live rows |
| 301 | Show me Sales Orders yesterday? | list: Sales Orders; date yesterday; use live rows |
| 302 | Show me Sales Orders this month? | list: Sales Orders; date this month; use live rows |
| 303 | Show me Sales Orders last month? | list: Sales Orders; date last month; use live rows |
| 304 | Are there any new Sales Orders today? | list: Sales Orders; date today; use live rows |
| 305 | Are there any new Sales Orders yesterday? | list: Sales Orders; date yesterday; use live rows |
| 306 | Are there any new Sales Orders this month? | list: Sales Orders; date this month; use live rows |
| 307 | Are there any new Sales Orders last month? | list: Sales Orders; date last month; use live rows |
| 308 | Show pending Sales Orders | list: Sales Orders; pending status |
| 309 | Did we receive any Sales Orders today? | list: Sales Orders; verified date today |
| 310 | Show yesterday’s Sales Orders | list: Sales Orders; date yesterday |
| 311 | List all Sales Orders | list: Sales Orders; all saved dates |
| 312 | What is the total amount of Sales Orders this month? | total: Sales Orders; only verified amounts, if available |
| 313 | Find records for ABB in Sales Orders | search/list: Sales Orders; exact supplied party filter |
| 314 | Where do I enter a new Sales Orders? | chat: offer entry for Sales Orders; require existing create permission |
| 315 | How do I create Sales Orders? | chat: guide the existing form and validation |
| 316 | I need to enter Sales Orders; where should I start? | chat: offer authorized entry for Sales Orders |
| 317 | Prepare a new Sales Orders form | draft: open an unsaved authorized form; no guessed values |
| 318 | What fields are in Sales Orders? | chat: configured fields for Sales Orders |
| 319 | What tabs are in Sales Orders? | chat: configured sections for Sales Orders |
| 320 | How do I fill the sections in Sales Orders? | chat: describe configured sections and required validation for Sales Orders |
| 321 | What can I fetch into Sales Orders? | chat: configured Fetch sources for Sales Orders |
| 322 | Which source documents are eligible for Sales Orders? | chat: configured Fetch sources; eligibility must be checked live |
| 323 | What comes next after Sales Orders? | chat: configured next stages, subject to verified status |
| 324 | Take me to Purchase Orders | navigate: Purchase Orders |
| 325 | Could you open Purchase Orders? | navigate: Purchase Orders |
| 326 | Where is Purchase Orders? | chat: exact configured menu path for Purchase Orders |
| 327 | What is Purchase Orders? | chat: configured purpose of Purchase Orders |
| 328 | Please navigate to Purchase Orders | navigate: Purchase Orders |
| 329 | Show me where to find Purchase Orders | chat: configured menu path for Purchase Orders |
| 330 | How many Purchase Orders today? | count: Purchase Orders; date today; use live rows |
| 331 | How many Purchase Orders yesterday? | count: Purchase Orders; date yesterday; use live rows |
| 332 | How many Purchase Orders this month? | count: Purchase Orders; date this month; use live rows |
| 333 | How many Purchase Orders last month? | count: Purchase Orders; date last month; use live rows |
| 334 | Show me Purchase Orders today? | list: Purchase Orders; date today; use live rows |
| 335 | Show me Purchase Orders yesterday? | list: Purchase Orders; date yesterday; use live rows |
| 336 | Show me Purchase Orders this month? | list: Purchase Orders; date this month; use live rows |
| 337 | Show me Purchase Orders last month? | list: Purchase Orders; date last month; use live rows |
| 338 | Are there any new Purchase Orders today? | list: Purchase Orders; date today; use live rows |
| 339 | Are there any new Purchase Orders yesterday? | list: Purchase Orders; date yesterday; use live rows |
| 340 | Are there any new Purchase Orders this month? | list: Purchase Orders; date this month; use live rows |
| 341 | Are there any new Purchase Orders last month? | list: Purchase Orders; date last month; use live rows |
| 342 | Show pending Purchase Orders | list: Purchase Orders; pending status |
| 343 | Did we receive any Purchase Orders today? | list: Purchase Orders; verified date today |
| 344 | Show yesterday’s Purchase Orders | list: Purchase Orders; date yesterday |
| 345 | List all Purchase Orders | list: Purchase Orders; all saved dates |
| 346 | What is the total amount of Purchase Orders this month? | total: Purchase Orders; only verified amounts, if available |
| 347 | Find records for ABB in Purchase Orders | search/list: Purchase Orders; exact supplied party filter |
| 348 | Where do I enter a new Purchase Orders? | chat: offer entry for Purchase Orders; require existing create permission |
| 349 | How do I create Purchase Orders? | chat: guide the existing form and validation |
| 350 | I need to enter Purchase Orders; where should I start? | chat: offer authorized entry for Purchase Orders |
| 351 | Prepare a new Purchase Orders form | draft: open an unsaved authorized form; no guessed values |
| 352 | What fields are in Purchase Orders? | chat: configured fields for Purchase Orders |
| 353 | What tabs are in Purchase Orders? | chat: configured sections for Purchase Orders |
| 354 | How do I fill the sections in Purchase Orders? | chat: describe configured sections and required validation for Purchase Orders |
| 355 | What can I fetch into Purchase Orders? | chat: configured Fetch sources for Purchase Orders |
| 356 | Which source documents are eligible for Purchase Orders? | chat: configured Fetch sources; eligibility must be checked live |
| 357 | What comes next after Purchase Orders? | chat: configured next stages, subject to verified status |
| 358 | Take me to GRN | navigate: GRN |
| 359 | Could you open GRN? | navigate: GRN |
| 360 | Where is GRN? | chat: exact configured menu path for GRN |
| 361 | What is GRN? | chat: configured purpose of GRN |
| 362 | Please navigate to GRN | navigate: GRN |
| 363 | Show me where to find GRN | chat: configured menu path for GRN |
| 364 | How many GRN today? | count: GRN; date today; use live rows |
| 365 | How many GRN yesterday? | count: GRN; date yesterday; use live rows |
| 366 | How many GRN this month? | count: GRN; date this month; use live rows |
| 367 | How many GRN last month? | count: GRN; date last month; use live rows |
| 368 | Show me GRN today? | list: GRN; date today; use live rows |
| 369 | Show me GRN yesterday? | list: GRN; date yesterday; use live rows |
| 370 | Show me GRN this month? | list: GRN; date this month; use live rows |
| 371 | Show me GRN last month? | list: GRN; date last month; use live rows |
| 372 | Are there any new GRN today? | list: GRN; date today; use live rows |
| 373 | Are there any new GRN yesterday? | list: GRN; date yesterday; use live rows |
| 374 | Are there any new GRN this month? | list: GRN; date this month; use live rows |
| 375 | Are there any new GRN last month? | list: GRN; date last month; use live rows |
| 376 | Show pending GRN | list: GRN; pending status |
| 377 | Did we receive any GRN today? | list: GRN; verified date today |
| 378 | Show yesterday’s GRN | list: GRN; date yesterday |
| 379 | List all GRN | list: GRN; all saved dates |
| 380 | What is the total amount of GRN this month? | total: GRN; only verified amounts, if available |
| 381 | Find records for ABB in GRN | search/list: GRN; exact supplied party filter |
| 382 | Where do I enter a new GRN? | chat: offer entry for GRN; require existing create permission |
| 383 | How do I create GRN? | chat: guide the existing form and validation |
| 384 | I need to enter GRN; where should I start? | chat: offer authorized entry for GRN |
| 385 | Prepare a new GRN form | draft: open an unsaved authorized form; no guessed values |
| 386 | What fields are in GRN? | chat: configured fields for GRN |
| 387 | What tabs are in GRN? | chat: configured sections for GRN |
| 388 | How do I fill the sections in GRN? | chat: describe configured sections and required validation for GRN |
| 389 | What can I fetch into GRN? | chat: configured Fetch sources for GRN |
| 390 | Which source documents are eligible for GRN? | chat: configured Fetch sources; eligibility must be checked live |
| 391 | What comes next after GRN? | chat: configured next stages, subject to verified status |
| 392 | Take me to Work Order | navigate: Work Order |
| 393 | Could you open Work Order? | navigate: Work Order |
| 394 | Where is Work Order? | chat: exact configured menu path for Work Order |
| 395 | What is Work Order? | chat: configured purpose of Work Order |
| 396 | Please navigate to Work Order | navigate: Work Order |
| 397 | Show me where to find Work Order | chat: configured menu path for Work Order |
| 398 | How many Work Order today? | count: Work Order; date today; use live rows |
| 399 | How many Work Order yesterday? | count: Work Order; date yesterday; use live rows |
| 400 | How many Work Order this month? | count: Work Order; date this month; use live rows |
| 401 | How many Work Order last month? | count: Work Order; date last month; use live rows |
| 402 | Show me Work Order today? | list: Work Order; date today; use live rows |
| 403 | Show me Work Order yesterday? | list: Work Order; date yesterday; use live rows |
| 404 | Show me Work Order this month? | list: Work Order; date this month; use live rows |
| 405 | Show me Work Order last month? | list: Work Order; date last month; use live rows |
| 406 | Are there any new Work Order today? | list: Work Order; date today; use live rows |
| 407 | Are there any new Work Order yesterday? | list: Work Order; date yesterday; use live rows |
| 408 | Are there any new Work Order this month? | list: Work Order; date this month; use live rows |
| 409 | Are there any new Work Order last month? | list: Work Order; date last month; use live rows |
| 410 | Show pending Work Order | list: Work Order; pending status |
| 411 | Did we receive any Work Order today? | list: Work Order; verified date today |
| 412 | Show yesterday’s Work Order | list: Work Order; date yesterday |
| 413 | List all Work Order | list: Work Order; all saved dates |
| 414 | What is the total amount of Work Order this month? | total: Work Order; only verified amounts, if available |
| 415 | Find records for ABB in Work Order | search/list: Work Order; exact supplied party filter |
| 416 | Where do I enter a new Work Order? | chat: offer entry for Work Order; require existing create permission |
| 417 | How do I create Work Order? | chat: guide the existing form and validation |
| 418 | I need to enter Work Order; where should I start? | chat: offer authorized entry for Work Order |
| 419 | Prepare a new Work Order form | draft: open an unsaved authorized form; no guessed values |
| 420 | What fields are in Work Order? | chat: configured fields for Work Order |
| 421 | What tabs are in Work Order? | chat: configured sections for Work Order |
| 422 | How do I fill the sections in Work Order? | chat: describe configured sections and required validation for Work Order |
| 423 | What can I fetch into Work Order? | chat: configured Fetch sources for Work Order |
| 424 | Which source documents are eligible for Work Order? | chat: configured Fetch sources; eligibility must be checked live |
| 425 | What comes next after Work Order? | chat: configured next stages, subject to verified status |
| 426 | Take me to Pending Approvals | navigate: Pending Approvals |
| 427 | Could you open Pending Approvals? | navigate: Pending Approvals |
| 428 | Where is Pending Approvals? | chat: exact configured menu path for Pending Approvals |
| 429 | What is Pending Approvals? | chat: configured purpose of Pending Approvals |
| 430 | Please navigate to Pending Approvals | navigate: Pending Approvals |
| 431 | Show me where to find Pending Approvals | chat: configured menu path for Pending Approvals |
| 432 | How many Pending Approvals today? | count: Pending Approvals; date today; use live rows |
| 433 | How many Pending Approvals yesterday? | count: Pending Approvals; date yesterday; use live rows |
| 434 | How many Pending Approvals this month? | count: Pending Approvals; date this month; use live rows |
| 435 | How many Pending Approvals last month? | count: Pending Approvals; date last month; use live rows |
| 436 | Show me Pending Approvals today? | list: Pending Approvals; date today; use live rows |
| 437 | Show me Pending Approvals yesterday? | list: Pending Approvals; date yesterday; use live rows |
| 438 | Show me Pending Approvals this month? | list: Pending Approvals; date this month; use live rows |
| 439 | Show me Pending Approvals last month? | list: Pending Approvals; date last month; use live rows |
| 440 | Are there any new Pending Approvals today? | list: Pending Approvals; date today; use live rows |
| 441 | Are there any new Pending Approvals yesterday? | list: Pending Approvals; date yesterday; use live rows |
| 442 | Are there any new Pending Approvals this month? | list: Pending Approvals; date this month; use live rows |
| 443 | Are there any new Pending Approvals last month? | list: Pending Approvals; date last month; use live rows |
| 444 | Show pending Pending Approvals | list: Pending Approvals; pending status |
| 445 | Did we receive any Pending Approvals today? | list: Pending Approvals; verified date today |
| 446 | Show yesterday’s Pending Approvals | list: Pending Approvals; date yesterday |
| 447 | List all Pending Approvals | list: Pending Approvals; all saved dates |
| 448 | What is the total amount of Pending Approvals this month? | total: Pending Approvals; only verified amounts, if available |
| 449 | Find records for ABB in Pending Approvals | search/list: Pending Approvals; exact supplied party filter |
| 450 | Take me to Sales Invoice | navigate: Sales Invoice |
| 451 | Could you open Sales Invoice? | navigate: Sales Invoice |
| 452 | Where is Sales Invoice? | chat: exact configured menu path for Sales Invoice |
| 453 | What is Sales Invoice? | chat: configured purpose of Sales Invoice |
| 454 | Please navigate to Sales Invoice | navigate: Sales Invoice |
| 455 | Show me where to find Sales Invoice | chat: configured menu path for Sales Invoice |
| 456 | How many Sales Invoice today? | count: Sales Invoice; date today; use live rows |
| 457 | How many Sales Invoice yesterday? | count: Sales Invoice; date yesterday; use live rows |
| 458 | How many Sales Invoice this month? | count: Sales Invoice; date this month; use live rows |
| 459 | How many Sales Invoice last month? | count: Sales Invoice; date last month; use live rows |
| 460 | Show me Sales Invoice today? | list: Sales Invoice; date today; use live rows |
| 461 | Show me Sales Invoice yesterday? | list: Sales Invoice; date yesterday; use live rows |
| 462 | Show me Sales Invoice this month? | list: Sales Invoice; date this month; use live rows |
| 463 | Show me Sales Invoice last month? | list: Sales Invoice; date last month; use live rows |
| 464 | Are there any new Sales Invoice today? | list: Sales Invoice; date today; use live rows |
| 465 | Are there any new Sales Invoice yesterday? | list: Sales Invoice; date yesterday; use live rows |
| 466 | Are there any new Sales Invoice this month? | list: Sales Invoice; date this month; use live rows |
| 467 | Are there any new Sales Invoice last month? | list: Sales Invoice; date last month; use live rows |
| 468 | Show pending Sales Invoice | list: Sales Invoice; pending status |
| 469 | Did we receive any Sales Invoice today? | list: Sales Invoice; verified date today |
| 470 | Show yesterday’s Sales Invoice | list: Sales Invoice; date yesterday |
| 471 | List all Sales Invoice | list: Sales Invoice; all saved dates |
| 472 | What is the total amount of Sales Invoice this month? | total: Sales Invoice; only verified amounts, if available |
| 473 | Find records for ABB in Sales Invoice | search/list: Sales Invoice; exact supplied party filter |
| 474 | Where do I enter a new Sales Invoice? | chat: offer entry for Sales Invoice; require existing create permission |
| 475 | How do I create Sales Invoice? | chat: guide the existing form and validation |
| 476 | I need to enter Sales Invoice; where should I start? | chat: offer authorized entry for Sales Invoice |
| 477 | Prepare a new Sales Invoice form | draft: open an unsaved authorized form; no guessed values |
| 478 | What fields are in Sales Invoice? | chat: configured fields for Sales Invoice |
| 479 | What tabs are in Sales Invoice? | chat: configured sections for Sales Invoice |
| 480 | How do I fill the sections in Sales Invoice? | chat: describe configured sections and required validation for Sales Invoice |
| 481 | What can I fetch into Sales Invoice? | chat: configured Fetch sources for Sales Invoice |
| 482 | Which source documents are eligible for Sales Invoice? | chat: configured Fetch sources; eligibility must be checked live |
| 483 | What comes next after Sales Invoice? | chat: configured next stages, subject to verified status |
| 484 | Take me to Customer Payments | navigate: Customer Payments |
| 485 | Could you open Customer Payments? | navigate: Customer Payments |
| 486 | Where is Customer Payments? | chat: exact configured menu path for Customer Payments |
| 487 | What is Customer Payments? | chat: configured purpose of Customer Payments |
| 488 | Please navigate to Customer Payments | navigate: Customer Payments |
| 489 | Show me where to find Customer Payments | chat: configured menu path for Customer Payments |
| 490 | Take me to Products | navigate: Products |
| 491 | Could you open Products? | navigate: Products |
| 492 | Where is Products? | chat: exact configured menu path for Products |
| 493 | What is Products? | chat: configured purpose of Products |
| 494 | Please navigate to Products | navigate: Products |
| 495 | Show me where to find Products | chat: configured menu path for Products |
| 496 | How many Products today? | count: Products; date today; use live rows |
| 497 | How many Products yesterday? | count: Products; date yesterday; use live rows |
| 498 | How many Products this month? | count: Products; date this month; use live rows |
| 499 | How many Products last month? | count: Products; date last month; use live rows |
| 500 | Show me Products today? | list: Products; date today; use live rows |
| 501 | Show me Products yesterday? | list: Products; date yesterday; use live rows |
| 502 | Show me Products this month? | list: Products; date this month; use live rows |
| 503 | Show me Products last month? | list: Products; date last month; use live rows |
| 504 | Are there any new Products today? | list: Products; date today; use live rows |
| 505 | Are there any new Products yesterday? | list: Products; date yesterday; use live rows |
| 506 | Are there any new Products this month? | list: Products; date this month; use live rows |
| 507 | Are there any new Products last month? | list: Products; date last month; use live rows |
| 508 | Show pending Products | list: Products; pending status |
| 509 | Did we receive any Products today? | list: Products; verified date today |
| 510 | Show yesterday’s Products | list: Products; date yesterday |
| 511 | List all Products | list: Products; all saved dates |
| 512 | What is the total amount of Products this month? | total: Products; only verified amounts, if available |
| 513 | Find records for ABB in Products | search/list: Products; exact supplied party filter |
| 514 | Take me to Customers | navigate: Customers |
| 515 | Could you open Customers? | navigate: Customers |
| 516 | Where is Customers? | chat: exact configured menu path for Customers |
| 517 | What is Customers? | chat: configured purpose of Customers |
| 518 | Please navigate to Customers | navigate: Customers |
| 519 | Show me where to find Customers | chat: configured menu path for Customers |
| 520 | How many Customers today? | count: Customers; date today; use live rows |
| 521 | How many Customers yesterday? | count: Customers; date yesterday; use live rows |
| 522 | How many Customers this month? | count: Customers; date this month; use live rows |
| 523 | How many Customers last month? | count: Customers; date last month; use live rows |
| 524 | Show me Customers today? | list: Customers; date today; use live rows |
| 525 | Show me Customers yesterday? | list: Customers; date yesterday; use live rows |
| 526 | Show me Customers this month? | list: Customers; date this month; use live rows |
| 527 | Show me Customers last month? | list: Customers; date last month; use live rows |
| 528 | Are there any new Customers today? | list: Customers; date today; use live rows |
| 529 | Are there any new Customers yesterday? | list: Customers; date yesterday; use live rows |
| 530 | Are there any new Customers this month? | list: Customers; date this month; use live rows |
| 531 | Are there any new Customers last month? | list: Customers; date last month; use live rows |
| 532 | Show pending Customers | list: Customers; pending status |
| 533 | Did we receive any Customers today? | list: Customers; verified date today |
| 534 | Show yesterday’s Customers | list: Customers; date yesterday |
| 535 | List all Customers | list: Customers; all saved dates |
| 536 | What is the total amount of Customers this month? | total: Customers; only verified amounts, if available |
| 537 | Find records for ABB in Customers | search/list: Customers; exact supplied party filter |
| 538 | Take me to Vendors | navigate: Vendors |
| 539 | Could you open Vendors? | navigate: Vendors |
| 540 | Where is Vendors? | chat: exact configured menu path for Vendors |
| 541 | What is Vendors? | chat: configured purpose of Vendors |
| 542 | Please navigate to Vendors | navigate: Vendors |
| 543 | Show me where to find Vendors | chat: configured menu path for Vendors |
| 544 | How many Vendors today? | count: Vendors; date today; use live rows |
| 545 | How many Vendors yesterday? | count: Vendors; date yesterday; use live rows |
| 546 | How many Vendors this month? | count: Vendors; date this month; use live rows |
| 547 | How many Vendors last month? | count: Vendors; date last month; use live rows |
| 548 | Show me Vendors today? | list: Vendors; date today; use live rows |
| 549 | Show me Vendors yesterday? | list: Vendors; date yesterday; use live rows |
| 550 | Show me Vendors this month? | list: Vendors; date this month; use live rows |
| 551 | Show me Vendors last month? | list: Vendors; date last month; use live rows |
| 552 | Are there any new Vendors today? | list: Vendors; date today; use live rows |
| 553 | Are there any new Vendors yesterday? | list: Vendors; date yesterday; use live rows |
| 554 | Are there any new Vendors this month? | list: Vendors; date this month; use live rows |
| 555 | Are there any new Vendors last month? | list: Vendors; date last month; use live rows |
| 556 | Show pending Vendors | list: Vendors; pending status |
| 557 | Did we receive any Vendors today? | list: Vendors; verified date today |
| 558 | Show yesterday’s Vendors | list: Vendors; date yesterday |
| 559 | List all Vendors | list: Vendors; all saved dates |
| 560 | What is the total amount of Vendors this month? | total: Vendors; only verified amounts, if available |
| 561 | Find records for ABB in Vendors | search/list: Vendors; exact supplied party filter |
| 562 | Take me to Activity Log | navigate: Activity Log |
| 563 | Could you open Activity Log? | navigate: Activity Log |
| 564 | Where is Activity Log? | chat: exact configured menu path for Activity Log |
| 565 | What is Activity Log? | chat: configured purpose of Activity Log |
| 566 | Please navigate to Activity Log | navigate: Activity Log |
| 567 | Show me where to find Activity Log | chat: configured menu path for Activity Log |
| 568 | Take me to HSN Master | navigate: HSN Master |
| 569 | Could you open HSN Master? | navigate: HSN Master |
| 570 | Where is HSN Master? | chat: exact configured menu path for HSN Master |
| 571 | What is HSN Master? | chat: configured purpose of HSN Master |
| 572 | Please navigate to HSN Master | navigate: HSN Master |
| 573 | Show me where to find HSN Master | chat: configured menu path for HSN Master |
| 574 | How many HSN Master today? | count: HSN Master; date today; use live rows |
| 575 | How many HSN Master yesterday? | count: HSN Master; date yesterday; use live rows |
| 576 | How many HSN Master this month? | count: HSN Master; date this month; use live rows |
| 577 | How many HSN Master last month? | count: HSN Master; date last month; use live rows |
| 578 | Show me HSN Master today? | list: HSN Master; date today; use live rows |
| 579 | Show me HSN Master yesterday? | list: HSN Master; date yesterday; use live rows |
| 580 | Show me HSN Master this month? | list: HSN Master; date this month; use live rows |
| 581 | Show me HSN Master last month? | list: HSN Master; date last month; use live rows |
| 582 | Are there any new HSN Master today? | list: HSN Master; date today; use live rows |
| 583 | Are there any new HSN Master yesterday? | list: HSN Master; date yesterday; use live rows |
| 584 | Are there any new HSN Master this month? | list: HSN Master; date this month; use live rows |
| 585 | Are there any new HSN Master last month? | list: HSN Master; date last month; use live rows |
| 586 | Show pending HSN Master | list: HSN Master; pending status |
| 587 | Did we receive any HSN Master today? | list: HSN Master; verified date today |
| 588 | Show yesterday’s HSN Master | list: HSN Master; date yesterday |
| 589 | List all HSN Master | list: HSN Master; all saved dates |
| 590 | What is the total amount of HSN Master this month? | total: HSN Master; only verified amounts, if available |
| 591 | Find records for ABB in HSN Master | search/list: HSN Master; exact supplied party filter |
| 592 | Take me to Groups | navigate: Groups |
| 593 | Could you open Groups? | navigate: Groups |
| 594 | Where is Groups? | chat: exact configured menu path for Groups |
| 595 | What is Groups? | chat: configured purpose of Groups |
| 596 | Please navigate to Groups | navigate: Groups |
| 597 | Show me where to find Groups | chat: configured menu path for Groups |
| 598 | How many Groups today? | count: Groups; date today; use live rows |
| 599 | How many Groups yesterday? | count: Groups; date yesterday; use live rows |
| 600 | How many Groups this month? | count: Groups; date this month; use live rows |
| 601 | How many Groups last month? | count: Groups; date last month; use live rows |
| 602 | Show me Groups today? | list: Groups; date today; use live rows |
| 603 | Show me Groups yesterday? | list: Groups; date yesterday; use live rows |
| 604 | Show me Groups this month? | list: Groups; date this month; use live rows |
| 605 | Show me Groups last month? | list: Groups; date last month; use live rows |
| 606 | Are there any new Groups today? | list: Groups; date today; use live rows |
| 607 | Are there any new Groups yesterday? | list: Groups; date yesterday; use live rows |
| 608 | Are there any new Groups this month? | list: Groups; date this month; use live rows |
| 609 | Are there any new Groups last month? | list: Groups; date last month; use live rows |
| 610 | Show pending Groups | list: Groups; pending status |
| 611 | Did we receive any Groups today? | list: Groups; verified date today |
| 612 | Show yesterday’s Groups | list: Groups; date yesterday |
| 613 | List all Groups | list: Groups; all saved dates |
| 614 | What is the total amount of Groups this month? | total: Groups; only verified amounts, if available |
| 615 | Find records for ABB in Groups | search/list: Groups; exact supplied party filter |
| 616 | Take me to UOM | navigate: UOM |
| 617 | Could you open UOM? | navigate: UOM |
| 618 | Where is UOM? | chat: exact configured menu path for UOM |
| 619 | What is UOM? | chat: configured purpose of UOM |
| 620 | Please navigate to UOM | navigate: UOM |
| 621 | Show me where to find UOM | chat: configured menu path for UOM |
| 622 | How many UOM today? | count: UOM; date today; use live rows |
| 623 | How many UOM yesterday? | count: UOM; date yesterday; use live rows |
| 624 | How many UOM this month? | count: UOM; date this month; use live rows |
| 625 | How many UOM last month? | count: UOM; date last month; use live rows |
| 626 | Show me UOM today? | list: UOM; date today; use live rows |
| 627 | Show me UOM yesterday? | list: UOM; date yesterday; use live rows |
| 628 | Show me UOM this month? | list: UOM; date this month; use live rows |
| 629 | Show me UOM last month? | list: UOM; date last month; use live rows |
| 630 | Are there any new UOM today? | list: UOM; date today; use live rows |
| 631 | Are there any new UOM yesterday? | list: UOM; date yesterday; use live rows |
| 632 | Are there any new UOM this month? | list: UOM; date this month; use live rows |
| 633 | Are there any new UOM last month? | list: UOM; date last month; use live rows |
| 634 | Show pending UOM | list: UOM; pending status |
| 635 | Did we receive any UOM today? | list: UOM; verified date today |
| 636 | Show yesterday’s UOM | list: UOM; date yesterday |
| 637 | List all UOM | list: UOM; all saved dates |
| 638 | What is the total amount of UOM this month? | total: UOM; only verified amounts, if available |
| 639 | Find records for ABB in UOM | search/list: UOM; exact supplied party filter |
| 640 | Take me to Seal Uploads | navigate: Seal Uploads |
| 641 | Could you open Seal Uploads? | navigate: Seal Uploads |
| 642 | Where is Seal Uploads? | chat: exact configured menu path for Seal Uploads |
| 643 | What is Seal Uploads? | chat: configured purpose of Seal Uploads |
| 644 | Please navigate to Seal Uploads | navigate: Seal Uploads |
| 645 | Show me where to find Seal Uploads | chat: configured menu path for Seal Uploads |
| 646 | Take me to Production BOM | navigate: Production BOM |
| 647 | Could you open Production BOM? | navigate: Production BOM |
| 648 | Where is Production BOM? | chat: exact configured menu path for Production BOM |
| 649 | What is Production BOM? | chat: configured purpose of Production BOM |
| 650 | Please navigate to Production BOM | navigate: Production BOM |
| 651 | Show me where to find Production BOM | chat: configured menu path for Production BOM |
| 652 | How many Production BOM today? | count: Production BOM; date today; use live rows |
| 653 | How many Production BOM yesterday? | count: Production BOM; date yesterday; use live rows |
| 654 | How many Production BOM this month? | count: Production BOM; date this month; use live rows |
| 655 | How many Production BOM last month? | count: Production BOM; date last month; use live rows |
| 656 | Show me Production BOM today? | list: Production BOM; date today; use live rows |
| 657 | Show me Production BOM yesterday? | list: Production BOM; date yesterday; use live rows |
| 658 | Show me Production BOM this month? | list: Production BOM; date this month; use live rows |
| 659 | Show me Production BOM last month? | list: Production BOM; date last month; use live rows |
| 660 | Are there any new Production BOM today? | list: Production BOM; date today; use live rows |
| 661 | Are there any new Production BOM yesterday? | list: Production BOM; date yesterday; use live rows |
| 662 | Are there any new Production BOM this month? | list: Production BOM; date this month; use live rows |
| 663 | Are there any new Production BOM last month? | list: Production BOM; date last month; use live rows |
| 664 | Show pending Production BOM | list: Production BOM; pending status |
| 665 | Did we receive any Production BOM today? | list: Production BOM; verified date today |
| 666 | Show yesterday’s Production BOM | list: Production BOM; date yesterday |
| 667 | List all Production BOM | list: Production BOM; all saved dates |
| 668 | What is the total amount of Production BOM this month? | total: Production BOM; only verified amounts, if available |
| 669 | Find records for ABB in Production BOM | search/list: Production BOM; exact supplied party filter |
| 670 | Take me to Route Card | navigate: Route Card |
| 671 | Could you open Route Card? | navigate: Route Card |
| 672 | Where is Route Card? | chat: exact configured menu path for Route Card |
| 673 | What is Route Card? | chat: configured purpose of Route Card |
| 674 | Please navigate to Route Card | navigate: Route Card |
| 675 | Show me where to find Route Card | chat: configured menu path for Route Card |
| 676 | How many Route Card today? | count: Route Card; date today; use live rows |
| 677 | How many Route Card yesterday? | count: Route Card; date yesterday; use live rows |
| 678 | How many Route Card this month? | count: Route Card; date this month; use live rows |
| 679 | How many Route Card last month? | count: Route Card; date last month; use live rows |
| 680 | Show me Route Card today? | list: Route Card; date today; use live rows |
| 681 | Show me Route Card yesterday? | list: Route Card; date yesterday; use live rows |
| 682 | Show me Route Card this month? | list: Route Card; date this month; use live rows |
| 683 | Show me Route Card last month? | list: Route Card; date last month; use live rows |
| 684 | Are there any new Route Card today? | list: Route Card; date today; use live rows |
| 685 | Are there any new Route Card yesterday? | list: Route Card; date yesterday; use live rows |
| 686 | Are there any new Route Card this month? | list: Route Card; date this month; use live rows |
| 687 | Are there any new Route Card last month? | list: Route Card; date last month; use live rows |
| 688 | Show pending Route Card | list: Route Card; pending status |
| 689 | Did we receive any Route Card today? | list: Route Card; verified date today |
| 690 | Show yesterday’s Route Card | list: Route Card; date yesterday |
| 691 | List all Route Card | list: Route Card; all saved dates |
| 692 | What is the total amount of Route Card this month? | total: Route Card; only verified amounts, if available |
| 693 | Find records for ABB in Route Card | search/list: Route Card; exact supplied party filter |
| 694 | Take me to Types | navigate: Types |
| 695 | Could you open Types? | navigate: Types |
| 696 | Where is Types? | chat: exact configured menu path for Types |
| 697 | What is Types? | chat: configured purpose of Types |
| 698 | Please navigate to Types | navigate: Types |
| 699 | Show me where to find Types | chat: configured menu path for Types |
| 700 | How many Types today? | count: Types; date today; use live rows |
| 701 | How many Types yesterday? | count: Types; date yesterday; use live rows |
| 702 | How many Types this month? | count: Types; date this month; use live rows |
| 703 | How many Types last month? | count: Types; date last month; use live rows |
| 704 | Show me Types today? | list: Types; date today; use live rows |
| 705 | Show me Types yesterday? | list: Types; date yesterday; use live rows |
| 706 | Show me Types this month? | list: Types; date this month; use live rows |
| 707 | Show me Types last month? | list: Types; date last month; use live rows |
| 708 | Are there any new Types today? | list: Types; date today; use live rows |
| 709 | Are there any new Types yesterday? | list: Types; date yesterday; use live rows |
| 710 | Are there any new Types this month? | list: Types; date this month; use live rows |
| 711 | Are there any new Types last month? | list: Types; date last month; use live rows |
| 712 | Show pending Types | list: Types; pending status |
| 713 | Did we receive any Types today? | list: Types; verified date today |
| 714 | Show yesterday’s Types | list: Types; date yesterday |
| 715 | List all Types | list: Types; all saved dates |
| 716 | What is the total amount of Types this month? | total: Types; only verified amounts, if available |
| 717 | Find records for ABB in Types | search/list: Types; exact supplied party filter |
| 718 | Take me to Categories | navigate: Categories |
| 719 | Could you open Categories? | navigate: Categories |
| 720 | Where is Categories? | chat: exact configured menu path for Categories |
| 721 | What is Categories? | chat: configured purpose of Categories |
| 722 | Please navigate to Categories | navigate: Categories |
| 723 | Show me where to find Categories | chat: configured menu path for Categories |
| 724 | How many Categories today? | count: Categories; date today; use live rows |
| 725 | How many Categories yesterday? | count: Categories; date yesterday; use live rows |
| 726 | How many Categories this month? | count: Categories; date this month; use live rows |
| 727 | How many Categories last month? | count: Categories; date last month; use live rows |
| 728 | Show me Categories today? | list: Categories; date today; use live rows |
| 729 | Show me Categories yesterday? | list: Categories; date yesterday; use live rows |
| 730 | Show me Categories this month? | list: Categories; date this month; use live rows |
| 731 | Show me Categories last month? | list: Categories; date last month; use live rows |
| 732 | Are there any new Categories today? | list: Categories; date today; use live rows |
| 733 | Are there any new Categories yesterday? | list: Categories; date yesterday; use live rows |
| 734 | Are there any new Categories this month? | list: Categories; date this month; use live rows |
| 735 | Are there any new Categories last month? | list: Categories; date last month; use live rows |
| 736 | Show pending Categories | list: Categories; pending status |
| 737 | Did we receive any Categories today? | list: Categories; verified date today |
| 738 | Show yesterday’s Categories | list: Categories; date yesterday |
| 739 | List all Categories | list: Categories; all saved dates |
| 740 | What is the total amount of Categories this month? | total: Categories; only verified amounts, if available |
| 741 | Find records for ABB in Categories | search/list: Categories; exact supplied party filter |
| 742 | Take me to Prospects | navigate: Prospects |
| 743 | Could you open Prospects? | navigate: Prospects |
| 744 | Where is Prospects? | chat: exact configured menu path for Prospects |
| 745 | What is Prospects? | chat: configured purpose of Prospects |
| 746 | Please navigate to Prospects | navigate: Prospects |
| 747 | Show me where to find Prospects | chat: configured menu path for Prospects |
| 748 | How many Prospects today? | count: Prospects; date today; use live rows |
| 749 | How many Prospects yesterday? | count: Prospects; date yesterday; use live rows |
| 750 | How many Prospects this month? | count: Prospects; date this month; use live rows |
| 751 | How many Prospects last month? | count: Prospects; date last month; use live rows |
| 752 | Show me Prospects today? | list: Prospects; date today; use live rows |
| 753 | Show me Prospects yesterday? | list: Prospects; date yesterday; use live rows |
| 754 | Show me Prospects this month? | list: Prospects; date this month; use live rows |
| 755 | Show me Prospects last month? | list: Prospects; date last month; use live rows |
| 756 | Are there any new Prospects today? | list: Prospects; date today; use live rows |
| 757 | Are there any new Prospects yesterday? | list: Prospects; date yesterday; use live rows |
| 758 | Are there any new Prospects this month? | list: Prospects; date this month; use live rows |
| 759 | Are there any new Prospects last month? | list: Prospects; date last month; use live rows |
| 760 | Show pending Prospects | list: Prospects; pending status |
| 761 | Did we receive any Prospects today? | list: Prospects; verified date today |
| 762 | Show yesterday’s Prospects | list: Prospects; date yesterday |
| 763 | List all Prospects | list: Prospects; all saved dates |
| 764 | What is the total amount of Prospects this month? | total: Prospects; only verified amounts, if available |
| 765 | Find records for ABB in Prospects | search/list: Prospects; exact supplied party filter |
| 766 | Take me to Process Master | navigate: Process Master |
| 767 | Could you open Process Master? | navigate: Process Master |
| 768 | Where is Process Master? | chat: exact configured menu path for Process Master |
| 769 | What is Process Master? | chat: configured purpose of Process Master |
| 770 | Please navigate to Process Master | navigate: Process Master |
| 771 | Show me where to find Process Master | chat: configured menu path for Process Master |
| 772 | How many Process Master today? | count: Process Master; date today; use live rows |
| 773 | How many Process Master yesterday? | count: Process Master; date yesterday; use live rows |
| 774 | How many Process Master this month? | count: Process Master; date this month; use live rows |
| 775 | How many Process Master last month? | count: Process Master; date last month; use live rows |
| 776 | Show me Process Master today? | list: Process Master; date today; use live rows |
| 777 | Show me Process Master yesterday? | list: Process Master; date yesterday; use live rows |
| 778 | Show me Process Master this month? | list: Process Master; date this month; use live rows |
| 779 | Show me Process Master last month? | list: Process Master; date last month; use live rows |
| 780 | Are there any new Process Master today? | list: Process Master; date today; use live rows |
| 781 | Are there any new Process Master yesterday? | list: Process Master; date yesterday; use live rows |
| 782 | Are there any new Process Master this month? | list: Process Master; date this month; use live rows |
| 783 | Are there any new Process Master last month? | list: Process Master; date last month; use live rows |
| 784 | Show pending Process Master | list: Process Master; pending status |
| 785 | Did we receive any Process Master today? | list: Process Master; verified date today |
| 786 | Show yesterday’s Process Master | list: Process Master; date yesterday |
| 787 | List all Process Master | list: Process Master; all saved dates |
| 788 | What is the total amount of Process Master this month? | total: Process Master; only verified amounts, if available |
| 789 | Find records for ABB in Process Master | search/list: Process Master; exact supplied party filter |
| 790 | Take me to WorkCenter/Machine Master | navigate: WorkCenter/Machine Master |
| 791 | Could you open WorkCenter/Machine Master? | navigate: WorkCenter/Machine Master |
| 792 | Where is WorkCenter/Machine Master? | chat: exact configured menu path for WorkCenter/Machine Master |
| 793 | What is WorkCenter/Machine Master? | chat: configured purpose of WorkCenter/Machine Master |
| 794 | Please navigate to WorkCenter/Machine Master | navigate: WorkCenter/Machine Master |
| 795 | Show me where to find WorkCenter/Machine Master | chat: configured menu path for WorkCenter/Machine Master |
| 796 | Take me to Instrument Master | navigate: Instrument Master |
| 797 | Could you open Instrument Master? | navigate: Instrument Master |
| 798 | Where is Instrument Master? | chat: exact configured menu path for Instrument Master |
| 799 | What is Instrument Master? | chat: configured purpose of Instrument Master |
| 800 | Please navigate to Instrument Master | navigate: Instrument Master |
| 801 | Show me where to find Instrument Master | chat: configured menu path for Instrument Master |
| 802 | How many Instrument Master today? | count: Instrument Master; date today; use live rows |
| 803 | How many Instrument Master yesterday? | count: Instrument Master; date yesterday; use live rows |
| 804 | How many Instrument Master this month? | count: Instrument Master; date this month; use live rows |
| 805 | How many Instrument Master last month? | count: Instrument Master; date last month; use live rows |
| 806 | Show me Instrument Master today? | list: Instrument Master; date today; use live rows |
| 807 | Show me Instrument Master yesterday? | list: Instrument Master; date yesterday; use live rows |
| 808 | Show me Instrument Master this month? | list: Instrument Master; date this month; use live rows |
| 809 | Show me Instrument Master last month? | list: Instrument Master; date last month; use live rows |
| 810 | Are there any new Instrument Master today? | list: Instrument Master; date today; use live rows |
| 811 | Are there any new Instrument Master yesterday? | list: Instrument Master; date yesterday; use live rows |
| 812 | Are there any new Instrument Master this month? | list: Instrument Master; date this month; use live rows |
| 813 | Are there any new Instrument Master last month? | list: Instrument Master; date last month; use live rows |
| 814 | Show pending Instrument Master | list: Instrument Master; pending status |
| 815 | Did we receive any Instrument Master today? | list: Instrument Master; verified date today |
| 816 | Show yesterday’s Instrument Master | list: Instrument Master; date yesterday |
| 817 | List all Instrument Master | list: Instrument Master; all saved dates |
| 818 | What is the total amount of Instrument Master this month? | total: Instrument Master; only verified amounts, if available |
| 819 | Find records for ABB in Instrument Master | search/list: Instrument Master; exact supplied party filter |
| 820 | Take me to Department Master | navigate: Department Master |
| 821 | Could you open Department Master? | navigate: Department Master |
| 822 | Where is Department Master? | chat: exact configured menu path for Department Master |
| 823 | What is Department Master? | chat: configured purpose of Department Master |
| 824 | Please navigate to Department Master | navigate: Department Master |
| 825 | Show me where to find Department Master | chat: configured menu path for Department Master |
| 826 | How many Department Master today? | count: Department Master; date today; use live rows |
| 827 | How many Department Master yesterday? | count: Department Master; date yesterday; use live rows |
| 828 | How many Department Master this month? | count: Department Master; date this month; use live rows |
| 829 | How many Department Master last month? | count: Department Master; date last month; use live rows |
| 830 | Show me Department Master today? | list: Department Master; date today; use live rows |
| 831 | Show me Department Master yesterday? | list: Department Master; date yesterday; use live rows |
| 832 | Show me Department Master this month? | list: Department Master; date this month; use live rows |
| 833 | Show me Department Master last month? | list: Department Master; date last month; use live rows |
| 834 | Are there any new Department Master today? | list: Department Master; date today; use live rows |
| 835 | Are there any new Department Master yesterday? | list: Department Master; date yesterday; use live rows |
| 836 | Are there any new Department Master this month? | list: Department Master; date this month; use live rows |
| 837 | Are there any new Department Master last month? | list: Department Master; date last month; use live rows |
| 838 | Show pending Department Master | list: Department Master; pending status |
| 839 | Did we receive any Department Master today? | list: Department Master; verified date today |
| 840 | Show yesterday’s Department Master | list: Department Master; date yesterday |
| 841 | List all Department Master | list: Department Master; all saved dates |
| 842 | What is the total amount of Department Master this month? | total: Department Master; only verified amounts, if available |
| 843 | Find records for ABB in Department Master | search/list: Department Master; exact supplied party filter |
| 844 | Take me to Quality Master | navigate: Quality Master |
| 845 | Could you open Quality Master? | navigate: Quality Master |
| 846 | Where is Quality Master? | chat: exact configured menu path for Quality Master |
| 847 | What is Quality Master? | chat: configured purpose of Quality Master |
| 848 | Please navigate to Quality Master | navigate: Quality Master |
| 849 | Show me where to find Quality Master | chat: configured menu path for Quality Master |
| 850 | Take me to Daily Task Master | navigate: Daily Task Master |
| 851 | Could you open Daily Task Master? | navigate: Daily Task Master |
| 852 | Where is Daily Task Master? | chat: exact configured menu path for Daily Task Master |
| 853 | What is Daily Task Master? | chat: configured purpose of Daily Task Master |
| 854 | Please navigate to Daily Task Master | navigate: Daily Task Master |
| 855 | Show me where to find Daily Task Master | chat: configured menu path for Daily Task Master |
| 856 | Take me to Asset Allocation | navigate: Asset Allocation |
| 857 | Could you open Asset Allocation? | navigate: Asset Allocation |
| 858 | Where is Asset Allocation? | chat: exact configured menu path for Asset Allocation |
| 859 | What is Asset Allocation? | chat: configured purpose of Asset Allocation |
| 860 | Please navigate to Asset Allocation | navigate: Asset Allocation |
| 861 | Show me where to find Asset Allocation | chat: configured menu path for Asset Allocation |
| 862 | Take me to Kind Attention | navigate: Kind Attention |
| 863 | Could you open Kind Attention? | navigate: Kind Attention |
| 864 | Where is Kind Attention? | chat: exact configured menu path for Kind Attention |
| 865 | What is Kind Attention? | chat: configured purpose of Kind Attention |
| 866 | Please navigate to Kind Attention | navigate: Kind Attention |
| 867 | Show me where to find Kind Attention | chat: configured menu path for Kind Attention |
| 868 | How many Kind Attention today? | count: Kind Attention; date today; use live rows |
| 869 | How many Kind Attention yesterday? | count: Kind Attention; date yesterday; use live rows |
| 870 | How many Kind Attention this month? | count: Kind Attention; date this month; use live rows |
| 871 | How many Kind Attention last month? | count: Kind Attention; date last month; use live rows |
| 872 | Show me Kind Attention today? | list: Kind Attention; date today; use live rows |
| 873 | Show me Kind Attention yesterday? | list: Kind Attention; date yesterday; use live rows |
| 874 | Show me Kind Attention this month? | list: Kind Attention; date this month; use live rows |
| 875 | Show me Kind Attention last month? | list: Kind Attention; date last month; use live rows |
| 876 | Are there any new Kind Attention today? | list: Kind Attention; date today; use live rows |
| 877 | Are there any new Kind Attention yesterday? | list: Kind Attention; date yesterday; use live rows |
| 878 | Are there any new Kind Attention this month? | list: Kind Attention; date this month; use live rows |
| 879 | Are there any new Kind Attention last month? | list: Kind Attention; date last month; use live rows |
| 880 | Show pending Kind Attention | list: Kind Attention; pending status |
| 881 | Did we receive any Kind Attention today? | list: Kind Attention; verified date today |
| 882 | Show yesterday’s Kind Attention | list: Kind Attention; date yesterday |
| 883 | List all Kind Attention | list: Kind Attention; all saved dates |
| 884 | What is the total amount of Kind Attention this month? | total: Kind Attention; only verified amounts, if available |
| 885 | Find records for ABB in Kind Attention | search/list: Kind Attention; exact supplied party filter |
| 886 | Take me to Remark Master | navigate: Remark Master |
| 887 | Could you open Remark Master? | navigate: Remark Master |
| 888 | Where is Remark Master? | chat: exact configured menu path for Remark Master |
| 889 | What is Remark Master? | chat: configured purpose of Remark Master |
| 890 | Please navigate to Remark Master | navigate: Remark Master |
| 891 | Show me where to find Remark Master | chat: configured menu path for Remark Master |
| 892 | How many Remark Master today? | count: Remark Master; date today; use live rows |
| 893 | How many Remark Master yesterday? | count: Remark Master; date yesterday; use live rows |
| 894 | How many Remark Master this month? | count: Remark Master; date this month; use live rows |
| 895 | How many Remark Master last month? | count: Remark Master; date last month; use live rows |
| 896 | Show me Remark Master today? | list: Remark Master; date today; use live rows |
| 897 | Show me Remark Master yesterday? | list: Remark Master; date yesterday; use live rows |
| 898 | Show me Remark Master this month? | list: Remark Master; date this month; use live rows |
| 899 | Show me Remark Master last month? | list: Remark Master; date last month; use live rows |
| 900 | Are there any new Remark Master today? | list: Remark Master; date today; use live rows |
| 901 | Are there any new Remark Master yesterday? | list: Remark Master; date yesterday; use live rows |
| 902 | Are there any new Remark Master this month? | list: Remark Master; date this month; use live rows |
| 903 | Are there any new Remark Master last month? | list: Remark Master; date last month; use live rows |
| 904 | Show pending Remark Master | list: Remark Master; pending status |
| 905 | Did we receive any Remark Master today? | list: Remark Master; verified date today |
| 906 | Show yesterday’s Remark Master | list: Remark Master; date yesterday |
| 907 | List all Remark Master | list: Remark Master; all saved dates |
| 908 | What is the total amount of Remark Master this month? | total: Remark Master; only verified amounts, if available |
| 909 | Find records for ABB in Remark Master | search/list: Remark Master; exact supplied party filter |
| 910 | Take me to General Task | navigate: General Task |
| 911 | Could you open General Task? | navigate: General Task |
| 912 | Where is General Task? | chat: exact configured menu path for General Task |
| 913 | What is General Task? | chat: configured purpose of General Task |
| 914 | Please navigate to General Task | navigate: General Task |
| 915 | Show me where to find General Task | chat: configured menu path for General Task |
| 916 | Take me to Process Price List | navigate: Process Price List |
| 917 | Could you open Process Price List? | navigate: Process Price List |
| 918 | Where is Process Price List? | chat: exact configured menu path for Process Price List |
| 919 | What is Process Price List? | chat: configured purpose of Process Price List |
| 920 | Please navigate to Process Price List | navigate: Process Price List |
| 921 | Show me where to find Process Price List | chat: configured menu path for Process Price List |
| 922 | Take me to Vendor Price List | navigate: Vendor Price List |
| 923 | Could you open Vendor Price List? | navigate: Vendor Price List |
| 924 | Where is Vendor Price List? | chat: exact configured menu path for Vendor Price List |
| 925 | What is Vendor Price List? | chat: configured purpose of Vendor Price List |
| 926 | Please navigate to Vendor Price List | navigate: Vendor Price List |
| 927 | Show me where to find Vendor Price List | chat: configured menu path for Vendor Price List |
| 928 | Take me to Customer Price List | navigate: Customer Price List |
| 929 | Could you open Customer Price List? | navigate: Customer Price List |
| 930 | Where is Customer Price List? | chat: exact configured menu path for Customer Price List |
| 931 | What is Customer Price List? | chat: configured purpose of Customer Price List |
| 932 | Please navigate to Customer Price List | navigate: Customer Price List |
| 933 | Show me where to find Customer Price List | chat: configured menu path for Customer Price List |
| 934 | Take me to Purchase Indents | navigate: Purchase Indents |
| 935 | Could you open Purchase Indents? | navigate: Purchase Indents |
| 936 | Where is Purchase Indents? | chat: exact configured menu path for Purchase Indents |
| 937 | What is Purchase Indents? | chat: configured purpose of Purchase Indents |
| 938 | Please navigate to Purchase Indents | navigate: Purchase Indents |
| 939 | Show me where to find Purchase Indents | chat: configured menu path for Purchase Indents |
| 940 | How many Purchase Indents today? | count: Purchase Indents; date today; use live rows |
| 941 | How many Purchase Indents yesterday? | count: Purchase Indents; date yesterday; use live rows |
| 942 | How many Purchase Indents this month? | count: Purchase Indents; date this month; use live rows |
| 943 | How many Purchase Indents last month? | count: Purchase Indents; date last month; use live rows |
| 944 | Show me Purchase Indents today? | list: Purchase Indents; date today; use live rows |
| 945 | Show me Purchase Indents yesterday? | list: Purchase Indents; date yesterday; use live rows |
| 946 | Show me Purchase Indents this month? | list: Purchase Indents; date this month; use live rows |
| 947 | Show me Purchase Indents last month? | list: Purchase Indents; date last month; use live rows |
| 948 | Are there any new Purchase Indents today? | list: Purchase Indents; date today; use live rows |
| 949 | Are there any new Purchase Indents yesterday? | list: Purchase Indents; date yesterday; use live rows |
| 950 | Are there any new Purchase Indents this month? | list: Purchase Indents; date this month; use live rows |
| 951 | Are there any new Purchase Indents last month? | list: Purchase Indents; date last month; use live rows |
| 952 | Show pending Purchase Indents | list: Purchase Indents; pending status |
| 953 | Did we receive any Purchase Indents today? | list: Purchase Indents; verified date today |
| 954 | Show yesterday’s Purchase Indents | list: Purchase Indents; date yesterday |
| 955 | List all Purchase Indents | list: Purchase Indents; all saved dates |
| 956 | What is the total amount of Purchase Indents this month? | total: Purchase Indents; only verified amounts, if available |
| 957 | Find records for ABB in Purchase Indents | search/list: Purchase Indents; exact supplied party filter |
| 958 | Where do I enter a new Purchase Indents? | chat: offer entry for Purchase Indents; require existing create permission |
| 959 | How do I create Purchase Indents? | chat: guide the existing form and validation |
| 960 | I need to enter Purchase Indents; where should I start? | chat: offer authorized entry for Purchase Indents |
| 961 | Prepare a new Purchase Indents form | draft: open an unsaved authorized form; no guessed values |
| 962 | What fields are in Purchase Indents? | chat: configured fields for Purchase Indents |
| 963 | What tabs are in Purchase Indents? | chat: configured sections for Purchase Indents |
| 964 | How do I fill the sections in Purchase Indents? | chat: describe configured sections and required validation for Purchase Indents |
| 965 | What can I fetch into Purchase Indents? | chat: configured Fetch sources for Purchase Indents |
| 966 | Which source documents are eligible for Purchase Indents? | chat: configured Fetch sources; eligibility must be checked live |
| 967 | What comes next after Purchase Indents? | chat: configured next stages, subject to verified status |
| 968 | Take me to Indent To Order | navigate: Indent To Order |
| 969 | Could you open Indent To Order? | navigate: Indent To Order |
| 970 | Where is Indent To Order? | chat: exact configured menu path for Indent To Order |
| 971 | What is Indent To Order? | chat: configured purpose of Indent To Order |
| 972 | Please navigate to Indent To Order | navigate: Indent To Order |
| 973 | Show me where to find Indent To Order | chat: configured menu path for Indent To Order |
| 974 | How many Indent To Order today? | count: Indent To Order; date today; use live rows |
| 975 | How many Indent To Order yesterday? | count: Indent To Order; date yesterday; use live rows |
| 976 | How many Indent To Order this month? | count: Indent To Order; date this month; use live rows |
| 977 | How many Indent To Order last month? | count: Indent To Order; date last month; use live rows |
| 978 | Show me Indent To Order today? | list: Indent To Order; date today; use live rows |
| 979 | Show me Indent To Order yesterday? | list: Indent To Order; date yesterday; use live rows |
| 980 | Show me Indent To Order this month? | list: Indent To Order; date this month; use live rows |
| 981 | Show me Indent To Order last month? | list: Indent To Order; date last month; use live rows |
| 982 | Are there any new Indent To Order today? | list: Indent To Order; date today; use live rows |
| 983 | Are there any new Indent To Order yesterday? | list: Indent To Order; date yesterday; use live rows |
| 984 | Are there any new Indent To Order this month? | list: Indent To Order; date this month; use live rows |
| 985 | Are there any new Indent To Order last month? | list: Indent To Order; date last month; use live rows |
| 986 | Show pending Indent To Order | list: Indent To Order; pending status |
| 987 | Did we receive any Indent To Order today? | list: Indent To Order; verified date today |
| 988 | Show yesterday’s Indent To Order | list: Indent To Order; date yesterday |
| 989 | List all Indent To Order | list: Indent To Order; all saved dates |
| 990 | What is the total amount of Indent To Order this month? | total: Indent To Order; only verified amounts, if available |
| 991 | Find records for ABB in Indent To Order | search/list: Indent To Order; exact supplied party filter |
| 992 | Where do I enter a new Indent To Order? | chat: offer entry for Indent To Order; require existing create permission |
| 993 | How do I create Indent To Order? | chat: guide the existing form and validation |
| 994 | I need to enter Indent To Order; where should I start? | chat: offer authorized entry for Indent To Order |
| 995 | Prepare a new Indent To Order form | draft: open an unsaved authorized form; no guessed values |
| 996 | What fields are in Indent To Order? | chat: configured fields for Indent To Order |
| 997 | What tabs are in Indent To Order? | chat: configured sections for Indent To Order |
| 998 | How do I fill the sections in Indent To Order? | chat: describe configured sections and required validation for Indent To Order |
| 999 | What can I fetch into Indent To Order? | chat: configured Fetch sources for Indent To Order |
| 1000 | Which source documents are eligible for Indent To Order? | chat: configured Fetch sources; eligibility must be checked live |
| 1001 | What comes next after Indent To Order? | chat: configured next stages, subject to verified status |
| 1002 | Take me to Purchase | navigate: Purchase |
| 1003 | Could you open Purchase? | navigate: Purchase |
| 1004 | Where is Purchase? | chat: exact configured menu path for Purchase |
| 1005 | What is Purchase? | chat: configured purpose of Purchase |
| 1006 | Please navigate to Purchase | navigate: Purchase |
| 1007 | Show me where to find Purchase | chat: configured menu path for Purchase |
| 1008 | How many Purchase today? | count: Purchase; date today; use live rows |
| 1009 | How many Purchase yesterday? | count: Purchase; date yesterday; use live rows |
| 1010 | How many Purchase this month? | count: Purchase; date this month; use live rows |
| 1011 | How many Purchase last month? | count: Purchase; date last month; use live rows |
| 1012 | Show me Purchase today? | list: Purchase; date today; use live rows |
| 1013 | Show me Purchase yesterday? | list: Purchase; date yesterday; use live rows |
| 1014 | Show me Purchase this month? | list: Purchase; date this month; use live rows |
| 1015 | Show me Purchase last month? | list: Purchase; date last month; use live rows |
| 1016 | Are there any new Purchase today? | list: Purchase; date today; use live rows |
| 1017 | Are there any new Purchase yesterday? | list: Purchase; date yesterday; use live rows |
| 1018 | Are there any new Purchase this month? | list: Purchase; date this month; use live rows |
| 1019 | Are there any new Purchase last month? | list: Purchase; date last month; use live rows |
| 1020 | Show pending Purchase | list: Purchase; pending status |
| 1021 | Did we receive any Purchase today? | list: Purchase; verified date today |
| 1022 | Show yesterday’s Purchase | list: Purchase; date yesterday |
| 1023 | List all Purchase | list: Purchase; all saved dates |
| 1024 | What is the total amount of Purchase this month? | total: Purchase; only verified amounts, if available |
| 1025 | Find records for ABB in Purchase | search/list: Purchase; exact supplied party filter |
| 1026 | Where do I enter a new Purchase? | chat: offer entry for Purchase; require existing create permission |
| 1027 | How do I create Purchase? | chat: guide the existing form and validation |
| 1028 | I need to enter Purchase; where should I start? | chat: offer authorized entry for Purchase |
| 1029 | Prepare a new Purchase form | draft: open an unsaved authorized form; no guessed values |
| 1030 | What fields are in Purchase? | chat: configured fields for Purchase |
| 1031 | What tabs are in Purchase? | chat: configured sections for Purchase |
| 1032 | How do I fill the sections in Purchase? | chat: describe configured sections and required validation for Purchase |
| 1033 | What can I fetch into Purchase? | chat: configured Fetch sources for Purchase |
| 1034 | Which source documents are eligible for Purchase? | chat: configured Fetch sources; eligibility must be checked live |
| 1035 | What comes next after Purchase? | chat: configured next stages, subject to verified status |
| 1036 | Take me to Tally Link - Purchase | navigate: Tally Link - Purchase |
| 1037 | Could you open Tally Link - Purchase? | navigate: Tally Link - Purchase |
| 1038 | Where is Tally Link - Purchase? | chat: exact configured menu path for Tally Link - Purchase |
| 1039 | What is Tally Link - Purchase? | chat: configured purpose of Tally Link - Purchase |
| 1040 | Please navigate to Tally Link - Purchase | navigate: Tally Link - Purchase |
| 1041 | Show me where to find Tally Link - Purchase | chat: configured menu path for Tally Link - Purchase |
| 1042 | Take me to CRM Pipeline | navigate: CRM Pipeline |
| 1043 | Could you open CRM Pipeline? | navigate: CRM Pipeline |
| 1044 | Where is CRM Pipeline? | chat: exact configured menu path for CRM Pipeline |
| 1045 | What is CRM Pipeline? | chat: configured purpose of CRM Pipeline |
| 1046 | Please navigate to CRM Pipeline | navigate: CRM Pipeline |
| 1047 | Show me where to find CRM Pipeline | chat: configured menu path for CRM Pipeline |
| 1048 | Take me to Delivery Challan | navigate: Delivery Challan |
| 1049 | Could you open Delivery Challan? | navigate: Delivery Challan |
| 1050 | Where is Delivery Challan? | chat: exact configured menu path for Delivery Challan |
| 1051 | What is Delivery Challan? | chat: configured purpose of Delivery Challan |
| 1052 | Please navigate to Delivery Challan | navigate: Delivery Challan |
| 1053 | Show me where to find Delivery Challan | chat: configured menu path for Delivery Challan |
| 1054 | How many Delivery Challan today? | count: Delivery Challan; date today; use live rows |
| 1055 | How many Delivery Challan yesterday? | count: Delivery Challan; date yesterday; use live rows |
| 1056 | How many Delivery Challan this month? | count: Delivery Challan; date this month; use live rows |
| 1057 | How many Delivery Challan last month? | count: Delivery Challan; date last month; use live rows |
| 1058 | Show me Delivery Challan today? | list: Delivery Challan; date today; use live rows |
| 1059 | Show me Delivery Challan yesterday? | list: Delivery Challan; date yesterday; use live rows |
| 1060 | Show me Delivery Challan this month? | list: Delivery Challan; date this month; use live rows |
| 1061 | Show me Delivery Challan last month? | list: Delivery Challan; date last month; use live rows |
| 1062 | Are there any new Delivery Challan today? | list: Delivery Challan; date today; use live rows |
| 1063 | Are there any new Delivery Challan yesterday? | list: Delivery Challan; date yesterday; use live rows |
| 1064 | Are there any new Delivery Challan this month? | list: Delivery Challan; date this month; use live rows |
| 1065 | Are there any new Delivery Challan last month? | list: Delivery Challan; date last month; use live rows |
| 1066 | Show pending Delivery Challan | list: Delivery Challan; pending status |
| 1067 | Did we receive any Delivery Challan today? | list: Delivery Challan; verified date today |
| 1068 | Show yesterday’s Delivery Challan | list: Delivery Challan; date yesterday |
| 1069 | List all Delivery Challan | list: Delivery Challan; all saved dates |
| 1070 | What is the total amount of Delivery Challan this month? | total: Delivery Challan; only verified amounts, if available |
| 1071 | Find records for ABB in Delivery Challan | search/list: Delivery Challan; exact supplied party filter |
| 1072 | Where do I enter a new Delivery Challan? | chat: offer entry for Delivery Challan; require existing create permission |
| 1073 | How do I create Delivery Challan? | chat: guide the existing form and validation |
| 1074 | I need to enter Delivery Challan; where should I start? | chat: offer authorized entry for Delivery Challan |
| 1075 | Prepare a new Delivery Challan form | draft: open an unsaved authorized form; no guessed values |
| 1076 | What fields are in Delivery Challan? | chat: configured fields for Delivery Challan |
| 1077 | What tabs are in Delivery Challan? | chat: configured sections for Delivery Challan |
| 1078 | How do I fill the sections in Delivery Challan? | chat: describe configured sections and required validation for Delivery Challan |
| 1079 | What can I fetch into Delivery Challan? | chat: configured Fetch sources for Delivery Challan |
| 1080 | Which source documents are eligible for Delivery Challan? | chat: configured Fetch sources; eligibility must be checked live |
| 1081 | What comes next after Delivery Challan? | chat: configured next stages, subject to verified status |
| 1082 | Take me to Tally Link - Sales | navigate: Tally Link - Sales |
| 1083 | Could you open Tally Link - Sales? | navigate: Tally Link - Sales |
| 1084 | Where is Tally Link - Sales? | chat: exact configured menu path for Tally Link - Sales |
| 1085 | What is Tally Link - Sales? | chat: configured purpose of Tally Link - Sales |
| 1086 | Please navigate to Tally Link - Sales | navigate: Tally Link - Sales |
| 1087 | Show me where to find Tally Link - Sales | chat: configured menu path for Tally Link - Sales |
| 1088 | Take me to Sales Return | navigate: Sales Return |
| 1089 | Could you open Sales Return? | navigate: Sales Return |
| 1090 | Where is Sales Return? | chat: exact configured menu path for Sales Return |
| 1091 | What is Sales Return? | chat: configured purpose of Sales Return |
| 1092 | Please navigate to Sales Return | navigate: Sales Return |
| 1093 | Show me where to find Sales Return | chat: configured menu path for Sales Return |
| 1094 | How many Sales Return today? | count: Sales Return; date today; use live rows |
| 1095 | How many Sales Return yesterday? | count: Sales Return; date yesterday; use live rows |
| 1096 | How many Sales Return this month? | count: Sales Return; date this month; use live rows |
| 1097 | How many Sales Return last month? | count: Sales Return; date last month; use live rows |
| 1098 | Show me Sales Return today? | list: Sales Return; date today; use live rows |
| 1099 | Show me Sales Return yesterday? | list: Sales Return; date yesterday; use live rows |
| 1100 | Show me Sales Return this month? | list: Sales Return; date this month; use live rows |
| 1101 | Show me Sales Return last month? | list: Sales Return; date last month; use live rows |
| 1102 | Are there any new Sales Return today? | list: Sales Return; date today; use live rows |
| 1103 | Are there any new Sales Return yesterday? | list: Sales Return; date yesterday; use live rows |
| 1104 | Are there any new Sales Return this month? | list: Sales Return; date this month; use live rows |
| 1105 | Are there any new Sales Return last month? | list: Sales Return; date last month; use live rows |
| 1106 | Show pending Sales Return | list: Sales Return; pending status |
| 1107 | Did we receive any Sales Return today? | list: Sales Return; verified date today |
| 1108 | Show yesterday’s Sales Return | list: Sales Return; date yesterday |
| 1109 | List all Sales Return | list: Sales Return; all saved dates |
| 1110 | What is the total amount of Sales Return this month? | total: Sales Return; only verified amounts, if available |
| 1111 | Find records for ABB in Sales Return | search/list: Sales Return; exact supplied party filter |
| 1112 | Where do I enter a new Sales Return? | chat: offer entry for Sales Return; require existing create permission |
| 1113 | How do I create Sales Return? | chat: guide the existing form and validation |
| 1114 | I need to enter Sales Return; where should I start? | chat: offer authorized entry for Sales Return |
| 1115 | Prepare a new Sales Return form | draft: open an unsaved authorized form; no guessed values |
| 1116 | What fields are in Sales Return? | chat: configured fields for Sales Return |
| 1117 | What tabs are in Sales Return? | chat: configured sections for Sales Return |
| 1118 | How do I fill the sections in Sales Return? | chat: describe configured sections and required validation for Sales Return |
| 1119 | What can I fetch into Sales Return? | chat: configured Fetch sources for Sales Return |
| 1120 | Which source documents are eligible for Sales Return? | chat: configured Fetch sources; eligibility must be checked live |
| 1121 | What comes next after Sales Return? | chat: configured next stages, subject to verified status |
| 1122 | Take me to Proforma Invoice | navigate: Proforma Invoice |
| 1123 | Could you open Proforma Invoice? | navigate: Proforma Invoice |
| 1124 | Where is Proforma Invoice? | chat: exact configured menu path for Proforma Invoice |
| 1125 | What is Proforma Invoice? | chat: configured purpose of Proforma Invoice |
| 1126 | Please navigate to Proforma Invoice | navigate: Proforma Invoice |
| 1127 | Show me where to find Proforma Invoice | chat: configured menu path for Proforma Invoice |
| 1128 | How many Proforma Invoice today? | count: Proforma Invoice; date today; use live rows |
| 1129 | How many Proforma Invoice yesterday? | count: Proforma Invoice; date yesterday; use live rows |
| 1130 | How many Proforma Invoice this month? | count: Proforma Invoice; date this month; use live rows |
| 1131 | How many Proforma Invoice last month? | count: Proforma Invoice; date last month; use live rows |
| 1132 | Show me Proforma Invoice today? | list: Proforma Invoice; date today; use live rows |
| 1133 | Show me Proforma Invoice yesterday? | list: Proforma Invoice; date yesterday; use live rows |
| 1134 | Show me Proforma Invoice this month? | list: Proforma Invoice; date this month; use live rows |
| 1135 | Show me Proforma Invoice last month? | list: Proforma Invoice; date last month; use live rows |
| 1136 | Are there any new Proforma Invoice today? | list: Proforma Invoice; date today; use live rows |
| 1137 | Are there any new Proforma Invoice yesterday? | list: Proforma Invoice; date yesterday; use live rows |
| 1138 | Are there any new Proforma Invoice this month? | list: Proforma Invoice; date this month; use live rows |
| 1139 | Are there any new Proforma Invoice last month? | list: Proforma Invoice; date last month; use live rows |
| 1140 | Show pending Proforma Invoice | list: Proforma Invoice; pending status |
| 1141 | Did we receive any Proforma Invoice today? | list: Proforma Invoice; verified date today |
| 1142 | Show yesterday’s Proforma Invoice | list: Proforma Invoice; date yesterday |
| 1143 | List all Proforma Invoice | list: Proforma Invoice; all saved dates |
| 1144 | What is the total amount of Proforma Invoice this month? | total: Proforma Invoice; only verified amounts, if available |
| 1145 | Find records for ABB in Proforma Invoice | search/list: Proforma Invoice; exact supplied party filter |
| 1146 | Where do I enter a new Proforma Invoice? | chat: offer entry for Proforma Invoice; require existing create permission |
| 1147 | How do I create Proforma Invoice? | chat: guide the existing form and validation |
| 1148 | I need to enter Proforma Invoice; where should I start? | chat: offer authorized entry for Proforma Invoice |
| 1149 | Prepare a new Proforma Invoice form | draft: open an unsaved authorized form; no guessed values |
| 1150 | What fields are in Proforma Invoice? | chat: configured fields for Proforma Invoice |
| 1151 | What tabs are in Proforma Invoice? | chat: configured sections for Proforma Invoice |
| 1152 | How do I fill the sections in Proforma Invoice? | chat: describe configured sections and required validation for Proforma Invoice |
| 1153 | What can I fetch into Proforma Invoice? | chat: configured Fetch sources for Proforma Invoice |
| 1154 | Which source documents are eligible for Proforma Invoice? | chat: configured Fetch sources; eligibility must be checked live |
| 1155 | Take me to Credit Note | navigate: Credit Note |
| 1156 | Could you open Credit Note? | navigate: Credit Note |
| 1157 | Where is Credit Note? | chat: exact configured menu path for Credit Note |
| 1158 | What is Credit Note? | chat: configured purpose of Credit Note |
| 1159 | Please navigate to Credit Note | navigate: Credit Note |
| 1160 | Show me where to find Credit Note | chat: configured menu path for Credit Note |
| 1161 | How many Credit Note today? | count: Credit Note; date today; use live rows |
| 1162 | How many Credit Note yesterday? | count: Credit Note; date yesterday; use live rows |
| 1163 | How many Credit Note this month? | count: Credit Note; date this month; use live rows |
| 1164 | How many Credit Note last month? | count: Credit Note; date last month; use live rows |
| 1165 | Show me Credit Note today? | list: Credit Note; date today; use live rows |
| 1166 | Show me Credit Note yesterday? | list: Credit Note; date yesterday; use live rows |
| 1167 | Show me Credit Note this month? | list: Credit Note; date this month; use live rows |
| 1168 | Show me Credit Note last month? | list: Credit Note; date last month; use live rows |
| 1169 | Are there any new Credit Note today? | list: Credit Note; date today; use live rows |
| 1170 | Are there any new Credit Note yesterday? | list: Credit Note; date yesterday; use live rows |
| 1171 | Are there any new Credit Note this month? | list: Credit Note; date this month; use live rows |
| 1172 | Are there any new Credit Note last month? | list: Credit Note; date last month; use live rows |
| 1173 | Show pending Credit Note | list: Credit Note; pending status |
| 1174 | Did we receive any Credit Note today? | list: Credit Note; verified date today |
| 1175 | Show yesterday’s Credit Note | list: Credit Note; date yesterday |
| 1176 | List all Credit Note | list: Credit Note; all saved dates |
| 1177 | What is the total amount of Credit Note this month? | total: Credit Note; only verified amounts, if available |
| 1178 | Find records for ABB in Credit Note | search/list: Credit Note; exact supplied party filter |
| 1179 | Where do I enter a new Credit Note? | chat: offer entry for Credit Note; require existing create permission |
| 1180 | How do I create Credit Note? | chat: guide the existing form and validation |
| 1181 | I need to enter Credit Note; where should I start? | chat: offer authorized entry for Credit Note |
| 1182 | Prepare a new Credit Note form | draft: open an unsaved authorized form; no guessed values |
| 1183 | What fields are in Credit Note? | chat: configured fields for Credit Note |
| 1184 | What tabs are in Credit Note? | chat: configured sections for Credit Note |
| 1185 | How do I fill the sections in Credit Note? | chat: describe configured sections and required validation for Credit Note |
| 1186 | What can I fetch into Credit Note? | chat: configured Fetch sources for Credit Note |
| 1187 | Which source documents are eligible for Credit Note? | chat: configured Fetch sources; eligibility must be checked live |
| 1188 | Take me to Material Issue | navigate: Material Issue |
| 1189 | Could you open Material Issue? | navigate: Material Issue |
| 1190 | Where is Material Issue? | chat: exact configured menu path for Material Issue |
| 1191 | What is Material Issue? | chat: configured purpose of Material Issue |
| 1192 | Please navigate to Material Issue | navigate: Material Issue |
| 1193 | Show me where to find Material Issue | chat: configured menu path for Material Issue |
| 1194 | How many Material Issue today? | count: Material Issue; date today; use live rows |
| 1195 | How many Material Issue yesterday? | count: Material Issue; date yesterday; use live rows |
| 1196 | How many Material Issue this month? | count: Material Issue; date this month; use live rows |
| 1197 | How many Material Issue last month? | count: Material Issue; date last month; use live rows |
| 1198 | Show me Material Issue today? | list: Material Issue; date today; use live rows |
| 1199 | Show me Material Issue yesterday? | list: Material Issue; date yesterday; use live rows |
| 1200 | Show me Material Issue this month? | list: Material Issue; date this month; use live rows |
| 1201 | Show me Material Issue last month? | list: Material Issue; date last month; use live rows |
| 1202 | Are there any new Material Issue today? | list: Material Issue; date today; use live rows |
| 1203 | Are there any new Material Issue yesterday? | list: Material Issue; date yesterday; use live rows |
| 1204 | Are there any new Material Issue this month? | list: Material Issue; date this month; use live rows |
| 1205 | Are there any new Material Issue last month? | list: Material Issue; date last month; use live rows |
| 1206 | Show pending Material Issue | list: Material Issue; pending status |
| 1207 | Did we receive any Material Issue today? | list: Material Issue; verified date today |
| 1208 | Show yesterday’s Material Issue | list: Material Issue; date yesterday |
| 1209 | List all Material Issue | list: Material Issue; all saved dates |
| 1210 | What is the total amount of Material Issue this month? | total: Material Issue; only verified amounts, if available |
| 1211 | Find records for ABB in Material Issue | search/list: Material Issue; exact supplied party filter |
| 1212 | Where do I enter a new Material Issue? | chat: offer entry for Material Issue; require existing create permission |
| 1213 | How do I create Material Issue? | chat: guide the existing form and validation |
| 1214 | I need to enter Material Issue; where should I start? | chat: offer authorized entry for Material Issue |
| 1215 | Prepare a new Material Issue form | draft: open an unsaved authorized form; no guessed values |
| 1216 | What fields are in Material Issue? | chat: configured fields for Material Issue |
| 1217 | What tabs are in Material Issue? | chat: configured sections for Material Issue |
| 1218 | How do I fill the sections in Material Issue? | chat: describe configured sections and required validation for Material Issue |
| 1219 | What can I fetch into Material Issue? | chat: configured Fetch sources for Material Issue |
| 1220 | Which source documents are eligible for Material Issue? | chat: configured Fetch sources; eligibility must be checked live |
| 1221 | What comes next after Material Issue? | chat: configured next stages, subject to verified status |
| 1222 | Take me to Scrap Entry | navigate: Scrap Entry |
| 1223 | Could you open Scrap Entry? | navigate: Scrap Entry |
| 1224 | Where is Scrap Entry? | chat: exact configured menu path for Scrap Entry |
| 1225 | What is Scrap Entry? | chat: configured purpose of Scrap Entry |
| 1226 | Please navigate to Scrap Entry | navigate: Scrap Entry |
| 1227 | Show me where to find Scrap Entry | chat: configured menu path for Scrap Entry |
| 1228 | How many Scrap Entry today? | count: Scrap Entry; date today; use live rows |
| 1229 | How many Scrap Entry yesterday? | count: Scrap Entry; date yesterday; use live rows |
| 1230 | How many Scrap Entry this month? | count: Scrap Entry; date this month; use live rows |
| 1231 | How many Scrap Entry last month? | count: Scrap Entry; date last month; use live rows |
| 1232 | Show me Scrap Entry today? | list: Scrap Entry; date today; use live rows |
| 1233 | Show me Scrap Entry yesterday? | list: Scrap Entry; date yesterday; use live rows |
| 1234 | Show me Scrap Entry this month? | list: Scrap Entry; date this month; use live rows |
| 1235 | Show me Scrap Entry last month? | list: Scrap Entry; date last month; use live rows |
| 1236 | Are there any new Scrap Entry today? | list: Scrap Entry; date today; use live rows |
| 1237 | Are there any new Scrap Entry yesterday? | list: Scrap Entry; date yesterday; use live rows |
| 1238 | Are there any new Scrap Entry this month? | list: Scrap Entry; date this month; use live rows |
| 1239 | Are there any new Scrap Entry last month? | list: Scrap Entry; date last month; use live rows |
| 1240 | Show pending Scrap Entry | list: Scrap Entry; pending status |
| 1241 | Did we receive any Scrap Entry today? | list: Scrap Entry; verified date today |
| 1242 | Show yesterday’s Scrap Entry | list: Scrap Entry; date yesterday |
| 1243 | List all Scrap Entry | list: Scrap Entry; all saved dates |
| 1244 | What is the total amount of Scrap Entry this month? | total: Scrap Entry; only verified amounts, if available |
| 1245 | Find records for ABB in Scrap Entry | search/list: Scrap Entry; exact supplied party filter |
| 1246 | Where do I enter a new Scrap Entry? | chat: offer entry for Scrap Entry; require existing create permission |
| 1247 | How do I create Scrap Entry? | chat: guide the existing form and validation |
| 1248 | I need to enter Scrap Entry; where should I start? | chat: offer authorized entry for Scrap Entry |
| 1249 | Prepare a new Scrap Entry form | draft: open an unsaved authorized form; no guessed values |
| 1250 | What fields are in Scrap Entry? | chat: configured fields for Scrap Entry |
| 1251 | What tabs are in Scrap Entry? | chat: configured sections for Scrap Entry |
| 1252 | How do I fill the sections in Scrap Entry? | chat: describe configured sections and required validation for Scrap Entry |
| 1253 | What can I fetch into Scrap Entry? | chat: configured Fetch sources for Scrap Entry |
| 1254 | Which source documents are eligible for Scrap Entry? | chat: configured Fetch sources; eligibility must be checked live |
| 1255 | Take me to Opening Stock | navigate: Opening Stock |
| 1256 | Could you open Opening Stock? | navigate: Opening Stock |
| 1257 | Where is Opening Stock? | chat: exact configured menu path for Opening Stock |
| 1258 | What is Opening Stock? | chat: configured purpose of Opening Stock |
| 1259 | Please navigate to Opening Stock | navigate: Opening Stock |
| 1260 | Show me where to find Opening Stock | chat: configured menu path for Opening Stock |
| 1261 | How many Opening Stock today? | count: Opening Stock; date today; use live rows |
| 1262 | How many Opening Stock yesterday? | count: Opening Stock; date yesterday; use live rows |
| 1263 | How many Opening Stock this month? | count: Opening Stock; date this month; use live rows |
| 1264 | How many Opening Stock last month? | count: Opening Stock; date last month; use live rows |
| 1265 | Show me Opening Stock today? | list: Opening Stock; date today; use live rows |
| 1266 | Show me Opening Stock yesterday? | list: Opening Stock; date yesterday; use live rows |
| 1267 | Show me Opening Stock this month? | list: Opening Stock; date this month; use live rows |
| 1268 | Show me Opening Stock last month? | list: Opening Stock; date last month; use live rows |
| 1269 | Are there any new Opening Stock today? | list: Opening Stock; date today; use live rows |
| 1270 | Are there any new Opening Stock yesterday? | list: Opening Stock; date yesterday; use live rows |
| 1271 | Are there any new Opening Stock this month? | list: Opening Stock; date this month; use live rows |
| 1272 | Are there any new Opening Stock last month? | list: Opening Stock; date last month; use live rows |
| 1273 | Show pending Opening Stock | list: Opening Stock; pending status |
| 1274 | Did we receive any Opening Stock today? | list: Opening Stock; verified date today |
| 1275 | Show yesterday’s Opening Stock | list: Opening Stock; date yesterday |
| 1276 | List all Opening Stock | list: Opening Stock; all saved dates |
| 1277 | What is the total amount of Opening Stock this month? | total: Opening Stock; only verified amounts, if available |
| 1278 | Find records for ABB in Opening Stock | search/list: Opening Stock; exact supplied party filter |
| 1279 | Where do I enter a new Opening Stock? | chat: offer entry for Opening Stock; require existing create permission |
| 1280 | How do I create Opening Stock? | chat: guide the existing form and validation |
| 1281 | I need to enter Opening Stock; where should I start? | chat: offer authorized entry for Opening Stock |
| 1282 | Prepare a new Opening Stock form | draft: open an unsaved authorized form; no guessed values |
| 1283 | What fields are in Opening Stock? | chat: configured fields for Opening Stock |
| 1284 | What tabs are in Opening Stock? | chat: configured sections for Opening Stock |
| 1285 | How do I fill the sections in Opening Stock? | chat: describe configured sections and required validation for Opening Stock |
| 1286 | Take me to Excess Stock | navigate: Excess Stock |
| 1287 | Could you open Excess Stock? | navigate: Excess Stock |
| 1288 | Where is Excess Stock? | chat: exact configured menu path for Excess Stock |
| 1289 | What is Excess Stock? | chat: configured purpose of Excess Stock |
| 1290 | Please navigate to Excess Stock | navigate: Excess Stock |
| 1291 | Show me where to find Excess Stock | chat: configured menu path for Excess Stock |
| 1292 | How many Excess Stock today? | count: Excess Stock; date today; use live rows |
| 1293 | How many Excess Stock yesterday? | count: Excess Stock; date yesterday; use live rows |
| 1294 | How many Excess Stock this month? | count: Excess Stock; date this month; use live rows |
| 1295 | How many Excess Stock last month? | count: Excess Stock; date last month; use live rows |
| 1296 | Show me Excess Stock today? | list: Excess Stock; date today; use live rows |
| 1297 | Show me Excess Stock yesterday? | list: Excess Stock; date yesterday; use live rows |
| 1298 | Show me Excess Stock this month? | list: Excess Stock; date this month; use live rows |
| 1299 | Show me Excess Stock last month? | list: Excess Stock; date last month; use live rows |
| 1300 | Are there any new Excess Stock today? | list: Excess Stock; date today; use live rows |
| 1301 | Are there any new Excess Stock yesterday? | list: Excess Stock; date yesterday; use live rows |
| 1302 | Are there any new Excess Stock this month? | list: Excess Stock; date this month; use live rows |
| 1303 | Are there any new Excess Stock last month? | list: Excess Stock; date last month; use live rows |
| 1304 | Show pending Excess Stock | list: Excess Stock; pending status |
| 1305 | Did we receive any Excess Stock today? | list: Excess Stock; verified date today |
| 1306 | Show yesterday’s Excess Stock | list: Excess Stock; date yesterday |
| 1307 | List all Excess Stock | list: Excess Stock; all saved dates |
| 1308 | What is the total amount of Excess Stock this month? | total: Excess Stock; only verified amounts, if available |
| 1309 | Find records for ABB in Excess Stock | search/list: Excess Stock; exact supplied party filter |
| 1310 | Where do I enter a new Excess Stock? | chat: offer entry for Excess Stock; require existing create permission |
| 1311 | How do I create Excess Stock? | chat: guide the existing form and validation |
| 1312 | I need to enter Excess Stock; where should I start? | chat: offer authorized entry for Excess Stock |
| 1313 | Prepare a new Excess Stock form | draft: open an unsaved authorized form; no guessed values |
| 1314 | What fields are in Excess Stock? | chat: configured fields for Excess Stock |
| 1315 | What tabs are in Excess Stock? | chat: configured sections for Excess Stock |
| 1316 | How do I fill the sections in Excess Stock? | chat: describe configured sections and required validation for Excess Stock |
| 1317 | Take me to Shortage Stock | navigate: Shortage Stock |
| 1318 | Could you open Shortage Stock? | navigate: Shortage Stock |
| 1319 | Where is Shortage Stock? | chat: exact configured menu path for Shortage Stock |
| 1320 | What is Shortage Stock? | chat: configured purpose of Shortage Stock |
| 1321 | Please navigate to Shortage Stock | navigate: Shortage Stock |
| 1322 | Show me where to find Shortage Stock | chat: configured menu path for Shortage Stock |
| 1323 | How many Shortage Stock today? | count: Shortage Stock; date today; use live rows |
| 1324 | How many Shortage Stock yesterday? | count: Shortage Stock; date yesterday; use live rows |
| 1325 | How many Shortage Stock this month? | count: Shortage Stock; date this month; use live rows |
| 1326 | How many Shortage Stock last month? | count: Shortage Stock; date last month; use live rows |
| 1327 | Show me Shortage Stock today? | list: Shortage Stock; date today; use live rows |
| 1328 | Show me Shortage Stock yesterday? | list: Shortage Stock; date yesterday; use live rows |
| 1329 | Show me Shortage Stock this month? | list: Shortage Stock; date this month; use live rows |
| 1330 | Show me Shortage Stock last month? | list: Shortage Stock; date last month; use live rows |
| 1331 | Are there any new Shortage Stock today? | list: Shortage Stock; date today; use live rows |
| 1332 | Are there any new Shortage Stock yesterday? | list: Shortage Stock; date yesterday; use live rows |
| 1333 | Are there any new Shortage Stock this month? | list: Shortage Stock; date this month; use live rows |
| 1334 | Are there any new Shortage Stock last month? | list: Shortage Stock; date last month; use live rows |
| 1335 | Show pending Shortage Stock | list: Shortage Stock; pending status |
| 1336 | Did we receive any Shortage Stock today? | list: Shortage Stock; verified date today |
| 1337 | Show yesterday’s Shortage Stock | list: Shortage Stock; date yesterday |
| 1338 | List all Shortage Stock | list: Shortage Stock; all saved dates |
| 1339 | What is the total amount of Shortage Stock this month? | total: Shortage Stock; only verified amounts, if available |
| 1340 | Find records for ABB in Shortage Stock | search/list: Shortage Stock; exact supplied party filter |
| 1341 | Where do I enter a new Shortage Stock? | chat: offer entry for Shortage Stock; require existing create permission |
| 1342 | How do I create Shortage Stock? | chat: guide the existing form and validation |
| 1343 | I need to enter Shortage Stock; where should I start? | chat: offer authorized entry for Shortage Stock |
| 1344 | Prepare a new Shortage Stock form | draft: open an unsaved authorized form; no guessed values |
| 1345 | What fields are in Shortage Stock? | chat: configured fields for Shortage Stock |
| 1346 | What tabs are in Shortage Stock? | chat: configured sections for Shortage Stock |
| 1347 | How do I fill the sections in Shortage Stock? | chat: describe configured sections and required validation for Shortage Stock |
| 1348 | Take me to Production Output | navigate: Production Output |
| 1349 | Could you open Production Output? | navigate: Production Output |
| 1350 | Where is Production Output? | chat: exact configured menu path for Production Output |
| 1351 | What is Production Output? | chat: configured purpose of Production Output |
| 1352 | Please navigate to Production Output | navigate: Production Output |
| 1353 | Show me where to find Production Output | chat: configured menu path for Production Output |
| 1354 | How many Production Output today? | count: Production Output; date today; use live rows |
| 1355 | How many Production Output yesterday? | count: Production Output; date yesterday; use live rows |
| 1356 | How many Production Output this month? | count: Production Output; date this month; use live rows |
| 1357 | How many Production Output last month? | count: Production Output; date last month; use live rows |
| 1358 | Show me Production Output today? | list: Production Output; date today; use live rows |
| 1359 | Show me Production Output yesterday? | list: Production Output; date yesterday; use live rows |
| 1360 | Show me Production Output this month? | list: Production Output; date this month; use live rows |
| 1361 | Show me Production Output last month? | list: Production Output; date last month; use live rows |
| 1362 | Are there any new Production Output today? | list: Production Output; date today; use live rows |
| 1363 | Are there any new Production Output yesterday? | list: Production Output; date yesterday; use live rows |
| 1364 | Are there any new Production Output this month? | list: Production Output; date this month; use live rows |
| 1365 | Are there any new Production Output last month? | list: Production Output; date last month; use live rows |
| 1366 | Show pending Production Output | list: Production Output; pending status |
| 1367 | Did we receive any Production Output today? | list: Production Output; verified date today |
| 1368 | Show yesterday’s Production Output | list: Production Output; date yesterday |
| 1369 | List all Production Output | list: Production Output; all saved dates |
| 1370 | What is the total amount of Production Output this month? | total: Production Output; only verified amounts, if available |
| 1371 | Find records for ABB in Production Output | search/list: Production Output; exact supplied party filter |
| 1372 | Where do I enter a new Production Output? | chat: offer entry for Production Output; require existing create permission |
| 1373 | How do I create Production Output? | chat: guide the existing form and validation |
| 1374 | I need to enter Production Output; where should I start? | chat: offer authorized entry for Production Output |
| 1375 | Prepare a new Production Output form | draft: open an unsaved authorized form; no guessed values |
| 1376 | What fields are in Production Output? | chat: configured fields for Production Output |
| 1377 | What tabs are in Production Output? | chat: configured sections for Production Output |
| 1378 | How do I fill the sections in Production Output? | chat: describe configured sections and required validation for Production Output |
| 1379 | What can I fetch into Production Output? | chat: configured Fetch sources for Production Output |
| 1380 | Which source documents are eligible for Production Output? | chat: configured Fetch sources; eligibility must be checked live |
| 1381 | What comes next after Production Output? | chat: configured next stages, subject to verified status |
| 1382 | Take me to Inward QC | navigate: Inward QC |
| 1383 | Could you open Inward QC? | navigate: Inward QC |
| 1384 | Where is Inward QC? | chat: exact configured menu path for Inward QC |
| 1385 | What is Inward QC? | chat: configured purpose of Inward QC |
| 1386 | Please navigate to Inward QC | navigate: Inward QC |
| 1387 | Show me where to find Inward QC | chat: configured menu path for Inward QC |
| 1388 | How many Inward QC today? | count: Inward QC; date today; use live rows |
| 1389 | How many Inward QC yesterday? | count: Inward QC; date yesterday; use live rows |
| 1390 | How many Inward QC this month? | count: Inward QC; date this month; use live rows |
| 1391 | How many Inward QC last month? | count: Inward QC; date last month; use live rows |
| 1392 | Show me Inward QC today? | list: Inward QC; date today; use live rows |
| 1393 | Show me Inward QC yesterday? | list: Inward QC; date yesterday; use live rows |
| 1394 | Show me Inward QC this month? | list: Inward QC; date this month; use live rows |
| 1395 | Show me Inward QC last month? | list: Inward QC; date last month; use live rows |
| 1396 | Are there any new Inward QC today? | list: Inward QC; date today; use live rows |
| 1397 | Are there any new Inward QC yesterday? | list: Inward QC; date yesterday; use live rows |
| 1398 | Are there any new Inward QC this month? | list: Inward QC; date this month; use live rows |
| 1399 | Are there any new Inward QC last month? | list: Inward QC; date last month; use live rows |
| 1400 | Show pending Inward QC | list: Inward QC; pending status |
| 1401 | Did we receive any Inward QC today? | list: Inward QC; verified date today |
| 1402 | Show yesterday’s Inward QC | list: Inward QC; date yesterday |
| 1403 | List all Inward QC | list: Inward QC; all saved dates |
| 1404 | What is the total amount of Inward QC this month? | total: Inward QC; only verified amounts, if available |
| 1405 | Find records for ABB in Inward QC | search/list: Inward QC; exact supplied party filter |
| 1406 | Where do I enter a new Inward QC? | chat: offer entry for Inward QC; require existing create permission |
| 1407 | How do I create Inward QC? | chat: guide the existing form and validation |
| 1408 | I need to enter Inward QC; where should I start? | chat: offer authorized entry for Inward QC |
| 1409 | Prepare a new Inward QC form | draft: open an unsaved authorized form; no guessed values |
| 1410 | What fields are in Inward QC? | chat: configured fields for Inward QC |
| 1411 | What tabs are in Inward QC? | chat: configured sections for Inward QC |
| 1412 | How do I fill the sections in Inward QC? | chat: describe configured sections and required validation for Inward QC |
| 1413 | What can I fetch into Inward QC? | chat: configured Fetch sources for Inward QC |
| 1414 | Which source documents are eligible for Inward QC? | chat: configured Fetch sources; eligibility must be checked live |
| 1415 | What comes next after Inward QC? | chat: configured next stages, subject to verified status |
| 1416 | Take me to Outward QC | navigate: Outward QC |
| 1417 | Could you open Outward QC? | navigate: Outward QC |
| 1418 | Where is Outward QC? | chat: exact configured menu path for Outward QC |
| 1419 | What is Outward QC? | chat: configured purpose of Outward QC |
| 1420 | Please navigate to Outward QC | navigate: Outward QC |
| 1421 | Show me where to find Outward QC | chat: configured menu path for Outward QC |
| 1422 | How many Outward QC today? | count: Outward QC; date today; use live rows |
| 1423 | How many Outward QC yesterday? | count: Outward QC; date yesterday; use live rows |
| 1424 | How many Outward QC this month? | count: Outward QC; date this month; use live rows |
| 1425 | How many Outward QC last month? | count: Outward QC; date last month; use live rows |
| 1426 | Show me Outward QC today? | list: Outward QC; date today; use live rows |
| 1427 | Show me Outward QC yesterday? | list: Outward QC; date yesterday; use live rows |
| 1428 | Show me Outward QC this month? | list: Outward QC; date this month; use live rows |
| 1429 | Show me Outward QC last month? | list: Outward QC; date last month; use live rows |
| 1430 | Are there any new Outward QC today? | list: Outward QC; date today; use live rows |
| 1431 | Are there any new Outward QC yesterday? | list: Outward QC; date yesterday; use live rows |
| 1432 | Are there any new Outward QC this month? | list: Outward QC; date this month; use live rows |
| 1433 | Are there any new Outward QC last month? | list: Outward QC; date last month; use live rows |
| 1434 | Show pending Outward QC | list: Outward QC; pending status |
| 1435 | Did we receive any Outward QC today? | list: Outward QC; verified date today |
| 1436 | Show yesterday’s Outward QC | list: Outward QC; date yesterday |
| 1437 | List all Outward QC | list: Outward QC; all saved dates |
| 1438 | What is the total amount of Outward QC this month? | total: Outward QC; only verified amounts, if available |
| 1439 | Find records for ABB in Outward QC | search/list: Outward QC; exact supplied party filter |
| 1440 | Where do I enter a new Outward QC? | chat: offer entry for Outward QC; require existing create permission |
| 1441 | How do I create Outward QC? | chat: guide the existing form and validation |
| 1442 | I need to enter Outward QC; where should I start? | chat: offer authorized entry for Outward QC |
| 1443 | Prepare a new Outward QC form | draft: open an unsaved authorized form; no guessed values |
| 1444 | What fields are in Outward QC? | chat: configured fields for Outward QC |
| 1445 | What tabs are in Outward QC? | chat: configured sections for Outward QC |
| 1446 | How do I fill the sections in Outward QC? | chat: describe configured sections and required validation for Outward QC |
| 1447 | What can I fetch into Outward QC? | chat: configured Fetch sources for Outward QC |
| 1448 | Which source documents are eligible for Outward QC? | chat: configured Fetch sources; eligibility must be checked live |
| 1449 | What comes next after Outward QC? | chat: configured next stages, subject to verified status |
| 1450 | Take me to Inward Quality Rejection | navigate: Inward Quality Rejection |
| 1451 | Could you open Inward Quality Rejection? | navigate: Inward Quality Rejection |
| 1452 | Where is Inward Quality Rejection? | chat: exact configured menu path for Inward Quality Rejection |
| 1453 | What is Inward Quality Rejection? | chat: configured purpose of Inward Quality Rejection |
| 1454 | Please navigate to Inward Quality Rejection | navigate: Inward Quality Rejection |
| 1455 | Show me where to find Inward Quality Rejection | chat: configured menu path for Inward Quality Rejection |
| 1456 | How many Inward Quality Rejection today? | count: Inward Quality Rejection; date today; use live rows |
| 1457 | How many Inward Quality Rejection yesterday? | count: Inward Quality Rejection; date yesterday; use live rows |
| 1458 | How many Inward Quality Rejection this month? | count: Inward Quality Rejection; date this month; use live rows |
| 1459 | How many Inward Quality Rejection last month? | count: Inward Quality Rejection; date last month; use live rows |
| 1460 | Show me Inward Quality Rejection today? | list: Inward Quality Rejection; date today; use live rows |
| 1461 | Show me Inward Quality Rejection yesterday? | list: Inward Quality Rejection; date yesterday; use live rows |
| 1462 | Show me Inward Quality Rejection this month? | list: Inward Quality Rejection; date this month; use live rows |
| 1463 | Show me Inward Quality Rejection last month? | list: Inward Quality Rejection; date last month; use live rows |
| 1464 | Are there any new Inward Quality Rejection today? | list: Inward Quality Rejection; date today; use live rows |
| 1465 | Are there any new Inward Quality Rejection yesterday? | list: Inward Quality Rejection; date yesterday; use live rows |
| 1466 | Are there any new Inward Quality Rejection this month? | list: Inward Quality Rejection; date this month; use live rows |
| 1467 | Are there any new Inward Quality Rejection last month? | list: Inward Quality Rejection; date last month; use live rows |
| 1468 | Show pending Inward Quality Rejection | list: Inward Quality Rejection; pending status |
| 1469 | Did we receive any Inward Quality Rejection today? | list: Inward Quality Rejection; verified date today |
| 1470 | Show yesterday’s Inward Quality Rejection | list: Inward Quality Rejection; date yesterday |
| 1471 | List all Inward Quality Rejection | list: Inward Quality Rejection; all saved dates |
| 1472 | What is the total amount of Inward Quality Rejection this month? | total: Inward Quality Rejection; only verified amounts, if available |
| 1473 | Find records for ABB in Inward Quality Rejection | search/list: Inward Quality Rejection; exact supplied party filter |
| 1474 | Where do I enter a new Inward Quality Rejection? | chat: offer entry for Inward Quality Rejection; require existing create permission |
| 1475 | How do I create Inward Quality Rejection? | chat: guide the existing form and validation |
| 1476 | I need to enter Inward Quality Rejection; where should I start? | chat: offer authorized entry for Inward Quality Rejection |
| 1477 | Prepare a new Inward Quality Rejection form | draft: open an unsaved authorized form; no guessed values |
| 1478 | What fields are in Inward Quality Rejection? | chat: configured fields for Inward Quality Rejection |
| 1479 | What tabs are in Inward Quality Rejection? | chat: configured sections for Inward Quality Rejection |
| 1480 | How do I fill the sections in Inward Quality Rejection? | chat: describe configured sections and required validation for Inward Quality Rejection |
| 1481 | Take me to Inward Quality | navigate: Inward Quality |
| 1482 | Could you open Inward Quality? | navigate: Inward Quality |
| 1483 | Where is Inward Quality? | chat: exact configured menu path for Inward Quality |
| 1484 | What is Inward Quality? | chat: configured purpose of Inward Quality |
| 1485 | Please navigate to Inward Quality | navigate: Inward Quality |
| 1486 | Show me where to find Inward Quality | chat: configured menu path for Inward Quality |
| 1487 | How many Inward Quality today? | count: Inward Quality; date today; use live rows |
| 1488 | How many Inward Quality yesterday? | count: Inward Quality; date yesterday; use live rows |
| 1489 | How many Inward Quality this month? | count: Inward Quality; date this month; use live rows |
| 1490 | How many Inward Quality last month? | count: Inward Quality; date last month; use live rows |
| 1491 | Show me Inward Quality today? | list: Inward Quality; date today; use live rows |
| 1492 | Show me Inward Quality yesterday? | list: Inward Quality; date yesterday; use live rows |
| 1493 | Show me Inward Quality this month? | list: Inward Quality; date this month; use live rows |
| 1494 | Show me Inward Quality last month? | list: Inward Quality; date last month; use live rows |
| 1495 | Are there any new Inward Quality today? | list: Inward Quality; date today; use live rows |
| 1496 | Are there any new Inward Quality yesterday? | list: Inward Quality; date yesterday; use live rows |
| 1497 | Are there any new Inward Quality this month? | list: Inward Quality; date this month; use live rows |
| 1498 | Are there any new Inward Quality last month? | list: Inward Quality; date last month; use live rows |
| 1499 | Show pending Inward Quality | list: Inward Quality; pending status |
| 1500 | Did we receive any Inward Quality today? | list: Inward Quality; verified date today |
| 1501 | Show yesterday’s Inward Quality | list: Inward Quality; date yesterday |
| 1502 | List all Inward Quality | list: Inward Quality; all saved dates |
| 1503 | What is the total amount of Inward Quality this month? | total: Inward Quality; only verified amounts, if available |
| 1504 | Find records for ABB in Inward Quality | search/list: Inward Quality; exact supplied party filter |
| 1505 | Where do I enter a new Inward Quality? | chat: offer entry for Inward Quality; require existing create permission |
| 1506 | How do I create Inward Quality? | chat: guide the existing form and validation |
| 1507 | I need to enter Inward Quality; where should I start? | chat: offer authorized entry for Inward Quality |
| 1508 | Prepare a new Inward Quality form | draft: open an unsaved authorized form; no guessed values |
| 1509 | What fields are in Inward Quality? | chat: configured fields for Inward Quality |
| 1510 | What tabs are in Inward Quality? | chat: configured sections for Inward Quality |
| 1511 | How do I fill the sections in Inward Quality? | chat: describe configured sections and required validation for Inward Quality |
| 1512 | What can I fetch into Inward Quality? | chat: configured Fetch sources for Inward Quality |
| 1513 | Which source documents are eligible for Inward Quality? | chat: configured Fetch sources; eligibility must be checked live |
| 1514 | Take me to Outsource Issue DC | navigate: Outsource Issue DC |
| 1515 | Could you open Outsource Issue DC? | navigate: Outsource Issue DC |
| 1516 | Where is Outsource Issue DC? | chat: exact configured menu path for Outsource Issue DC |
| 1517 | What is Outsource Issue DC? | chat: configured purpose of Outsource Issue DC |
| 1518 | Please navigate to Outsource Issue DC | navigate: Outsource Issue DC |
| 1519 | Show me where to find Outsource Issue DC | chat: configured menu path for Outsource Issue DC |
| 1520 | How many Outsource Issue DC today? | count: Outsource Issue DC; date today; use live rows |
| 1521 | How many Outsource Issue DC yesterday? | count: Outsource Issue DC; date yesterday; use live rows |
| 1522 | How many Outsource Issue DC this month? | count: Outsource Issue DC; date this month; use live rows |
| 1523 | How many Outsource Issue DC last month? | count: Outsource Issue DC; date last month; use live rows |
| 1524 | Show me Outsource Issue DC today? | list: Outsource Issue DC; date today; use live rows |
| 1525 | Show me Outsource Issue DC yesterday? | list: Outsource Issue DC; date yesterday; use live rows |
| 1526 | Show me Outsource Issue DC this month? | list: Outsource Issue DC; date this month; use live rows |
| 1527 | Show me Outsource Issue DC last month? | list: Outsource Issue DC; date last month; use live rows |
| 1528 | Are there any new Outsource Issue DC today? | list: Outsource Issue DC; date today; use live rows |
| 1529 | Are there any new Outsource Issue DC yesterday? | list: Outsource Issue DC; date yesterday; use live rows |
| 1530 | Are there any new Outsource Issue DC this month? | list: Outsource Issue DC; date this month; use live rows |
| 1531 | Are there any new Outsource Issue DC last month? | list: Outsource Issue DC; date last month; use live rows |
| 1532 | Show pending Outsource Issue DC | list: Outsource Issue DC; pending status |
| 1533 | Did we receive any Outsource Issue DC today? | list: Outsource Issue DC; verified date today |
| 1534 | Show yesterday’s Outsource Issue DC | list: Outsource Issue DC; date yesterday |
| 1535 | List all Outsource Issue DC | list: Outsource Issue DC; all saved dates |
| 1536 | What is the total amount of Outsource Issue DC this month? | total: Outsource Issue DC; only verified amounts, if available |
| 1537 | Find records for ABB in Outsource Issue DC | search/list: Outsource Issue DC; exact supplied party filter |
| 1538 | Where do I enter a new Outsource Issue DC? | chat: offer entry for Outsource Issue DC; require existing create permission |
| 1539 | How do I create Outsource Issue DC? | chat: guide the existing form and validation |
| 1540 | I need to enter Outsource Issue DC; where should I start? | chat: offer authorized entry for Outsource Issue DC |
| 1541 | Prepare a new Outsource Issue DC form | draft: open an unsaved authorized form; no guessed values |
| 1542 | What fields are in Outsource Issue DC? | chat: configured fields for Outsource Issue DC |
| 1543 | What tabs are in Outsource Issue DC? | chat: configured sections for Outsource Issue DC |
| 1544 | How do I fill the sections in Outsource Issue DC? | chat: describe configured sections and required validation for Outsource Issue DC |
| 1545 | What can I fetch into Outsource Issue DC? | chat: configured Fetch sources for Outsource Issue DC |
| 1546 | Which source documents are eligible for Outsource Issue DC? | chat: configured Fetch sources; eligibility must be checked live |
| 1547 | What comes next after Outsource Issue DC? | chat: configured next stages, subject to verified status |
| 1548 | Take me to Job Work Inward | navigate: Job Work Inward |
| 1549 | Could you open Job Work Inward? | navigate: Job Work Inward |
| 1550 | Where is Job Work Inward? | chat: exact configured menu path for Job Work Inward |
| 1551 | What is Job Work Inward? | chat: configured purpose of Job Work Inward |
| 1552 | Please navigate to Job Work Inward | navigate: Job Work Inward |
| 1553 | Show me where to find Job Work Inward | chat: configured menu path for Job Work Inward |
| 1554 | How many Job Work Inward today? | count: Job Work Inward; date today; use live rows |
| 1555 | How many Job Work Inward yesterday? | count: Job Work Inward; date yesterday; use live rows |
| 1556 | How many Job Work Inward this month? | count: Job Work Inward; date this month; use live rows |
| 1557 | How many Job Work Inward last month? | count: Job Work Inward; date last month; use live rows |
| 1558 | Show me Job Work Inward today? | list: Job Work Inward; date today; use live rows |
| 1559 | Show me Job Work Inward yesterday? | list: Job Work Inward; date yesterday; use live rows |
| 1560 | Show me Job Work Inward this month? | list: Job Work Inward; date this month; use live rows |
| 1561 | Show me Job Work Inward last month? | list: Job Work Inward; date last month; use live rows |
| 1562 | Are there any new Job Work Inward today? | list: Job Work Inward; date today; use live rows |
| 1563 | Are there any new Job Work Inward yesterday? | list: Job Work Inward; date yesterday; use live rows |
| 1564 | Are there any new Job Work Inward this month? | list: Job Work Inward; date this month; use live rows |
| 1565 | Are there any new Job Work Inward last month? | list: Job Work Inward; date last month; use live rows |
| 1566 | Show pending Job Work Inward | list: Job Work Inward; pending status |
| 1567 | Did we receive any Job Work Inward today? | list: Job Work Inward; verified date today |
| 1568 | Show yesterday’s Job Work Inward | list: Job Work Inward; date yesterday |
| 1569 | List all Job Work Inward | list: Job Work Inward; all saved dates |
| 1570 | What is the total amount of Job Work Inward this month? | total: Job Work Inward; only verified amounts, if available |
| 1571 | Find records for ABB in Job Work Inward | search/list: Job Work Inward; exact supplied party filter |
| 1572 | Where do I enter a new Job Work Inward? | chat: offer entry for Job Work Inward; require existing create permission |
| 1573 | How do I create Job Work Inward? | chat: guide the existing form and validation |
| 1574 | I need to enter Job Work Inward; where should I start? | chat: offer authorized entry for Job Work Inward |
| 1575 | Prepare a new Job Work Inward form | draft: open an unsaved authorized form; no guessed values |
| 1576 | What fields are in Job Work Inward? | chat: configured fields for Job Work Inward |
| 1577 | What tabs are in Job Work Inward? | chat: configured sections for Job Work Inward |
| 1578 | How do I fill the sections in Job Work Inward? | chat: describe configured sections and required validation for Job Work Inward |
| 1579 | What comes next after Job Work Inward? | chat: configured next stages, subject to verified status |
| 1580 | Take me to Job Work Return DC | navigate: Job Work Return DC |
| 1581 | Could you open Job Work Return DC? | navigate: Job Work Return DC |
| 1582 | Where is Job Work Return DC? | chat: exact configured menu path for Job Work Return DC |
| 1583 | What is Job Work Return DC? | chat: configured purpose of Job Work Return DC |
| 1584 | Please navigate to Job Work Return DC | navigate: Job Work Return DC |
| 1585 | Show me where to find Job Work Return DC | chat: configured menu path for Job Work Return DC |
| 1586 | How many Job Work Return DC today? | count: Job Work Return DC; date today; use live rows |
| 1587 | How many Job Work Return DC yesterday? | count: Job Work Return DC; date yesterday; use live rows |
| 1588 | How many Job Work Return DC this month? | count: Job Work Return DC; date this month; use live rows |
| 1589 | How many Job Work Return DC last month? | count: Job Work Return DC; date last month; use live rows |
| 1590 | Show me Job Work Return DC today? | list: Job Work Return DC; date today; use live rows |
| 1591 | Show me Job Work Return DC yesterday? | list: Job Work Return DC; date yesterday; use live rows |
| 1592 | Show me Job Work Return DC this month? | list: Job Work Return DC; date this month; use live rows |
| 1593 | Show me Job Work Return DC last month? | list: Job Work Return DC; date last month; use live rows |
| 1594 | Are there any new Job Work Return DC today? | list: Job Work Return DC; date today; use live rows |
| 1595 | Are there any new Job Work Return DC yesterday? | list: Job Work Return DC; date yesterday; use live rows |
| 1596 | Are there any new Job Work Return DC this month? | list: Job Work Return DC; date this month; use live rows |
| 1597 | Are there any new Job Work Return DC last month? | list: Job Work Return DC; date last month; use live rows |
| 1598 | Show pending Job Work Return DC | list: Job Work Return DC; pending status |
| 1599 | Did we receive any Job Work Return DC today? | list: Job Work Return DC; verified date today |
| 1600 | Show yesterday’s Job Work Return DC | list: Job Work Return DC; date yesterday |
| 1601 | List all Job Work Return DC | list: Job Work Return DC; all saved dates |
| 1602 | What is the total amount of Job Work Return DC this month? | total: Job Work Return DC; only verified amounts, if available |
| 1603 | Find records for ABB in Job Work Return DC | search/list: Job Work Return DC; exact supplied party filter |
| 1604 | Where do I enter a new Job Work Return DC? | chat: offer entry for Job Work Return DC; require existing create permission |
| 1605 | How do I create Job Work Return DC? | chat: guide the existing form and validation |
| 1606 | I need to enter Job Work Return DC; where should I start? | chat: offer authorized entry for Job Work Return DC |
| 1607 | Prepare a new Job Work Return DC form | draft: open an unsaved authorized form; no guessed values |
| 1608 | What fields are in Job Work Return DC? | chat: configured fields for Job Work Return DC |
| 1609 | What tabs are in Job Work Return DC? | chat: configured sections for Job Work Return DC |
| 1610 | How do I fill the sections in Job Work Return DC? | chat: describe configured sections and required validation for Job Work Return DC |
| 1611 | What can I fetch into Job Work Return DC? | chat: configured Fetch sources for Job Work Return DC |
| 1612 | Which source documents are eligible for Job Work Return DC? | chat: configured Fetch sources; eligibility must be checked live |
| 1613 | What comes next after Job Work Return DC? | chat: configured next stages, subject to verified status |
| 1614 | Take me to Outsource Receipt | navigate: Outsource Receipt |
| 1615 | Could you open Outsource Receipt? | navigate: Outsource Receipt |
| 1616 | Where is Outsource Receipt? | chat: exact configured menu path for Outsource Receipt |
| 1617 | What is Outsource Receipt? | chat: configured purpose of Outsource Receipt |
| 1618 | Please navigate to Outsource Receipt | navigate: Outsource Receipt |
| 1619 | Show me where to find Outsource Receipt | chat: configured menu path for Outsource Receipt |
| 1620 | How many Outsource Receipt today? | count: Outsource Receipt; date today; use live rows |
| 1621 | How many Outsource Receipt yesterday? | count: Outsource Receipt; date yesterday; use live rows |
| 1622 | How many Outsource Receipt this month? | count: Outsource Receipt; date this month; use live rows |
| 1623 | How many Outsource Receipt last month? | count: Outsource Receipt; date last month; use live rows |
| 1624 | Show me Outsource Receipt today? | list: Outsource Receipt; date today; use live rows |
| 1625 | Show me Outsource Receipt yesterday? | list: Outsource Receipt; date yesterday; use live rows |
| 1626 | Show me Outsource Receipt this month? | list: Outsource Receipt; date this month; use live rows |
| 1627 | Show me Outsource Receipt last month? | list: Outsource Receipt; date last month; use live rows |
| 1628 | Are there any new Outsource Receipt today? | list: Outsource Receipt; date today; use live rows |
| 1629 | Are there any new Outsource Receipt yesterday? | list: Outsource Receipt; date yesterday; use live rows |
| 1630 | Are there any new Outsource Receipt this month? | list: Outsource Receipt; date this month; use live rows |
| 1631 | Are there any new Outsource Receipt last month? | list: Outsource Receipt; date last month; use live rows |
| 1632 | Show pending Outsource Receipt | list: Outsource Receipt; pending status |
| 1633 | Did we receive any Outsource Receipt today? | list: Outsource Receipt; verified date today |
| 1634 | Show yesterday’s Outsource Receipt | list: Outsource Receipt; date yesterday |
| 1635 | List all Outsource Receipt | list: Outsource Receipt; all saved dates |
| 1636 | What is the total amount of Outsource Receipt this month? | total: Outsource Receipt; only verified amounts, if available |
| 1637 | Find records for ABB in Outsource Receipt | search/list: Outsource Receipt; exact supplied party filter |
| 1638 | Where do I enter a new Outsource Receipt? | chat: offer entry for Outsource Receipt; require existing create permission |
| 1639 | How do I create Outsource Receipt? | chat: guide the existing form and validation |
| 1640 | I need to enter Outsource Receipt; where should I start? | chat: offer authorized entry for Outsource Receipt |
| 1641 | Prepare a new Outsource Receipt form | draft: open an unsaved authorized form; no guessed values |
| 1642 | What fields are in Outsource Receipt? | chat: configured fields for Outsource Receipt |
| 1643 | What tabs are in Outsource Receipt? | chat: configured sections for Outsource Receipt |
| 1644 | How do I fill the sections in Outsource Receipt? | chat: describe configured sections and required validation for Outsource Receipt |
| 1645 | What can I fetch into Outsource Receipt? | chat: configured Fetch sources for Outsource Receipt |
| 1646 | Which source documents are eligible for Outsource Receipt? | chat: configured Fetch sources; eligibility must be checked live |
| 1647 | What comes next after Outsource Receipt? | chat: configured next stages, subject to verified status |
| 1648 | Take me to Material Request | navigate: Material Request |
| 1649 | Could you open Material Request? | navigate: Material Request |
| 1650 | Where is Material Request? | chat: exact configured menu path for Material Request |
| 1651 | What is Material Request? | chat: configured purpose of Material Request |
| 1652 | Please navigate to Material Request | navigate: Material Request |
| 1653 | Show me where to find Material Request | chat: configured menu path for Material Request |
| 1654 | How many Material Request today? | count: Material Request; date today; use live rows |
| 1655 | How many Material Request yesterday? | count: Material Request; date yesterday; use live rows |
| 1656 | How many Material Request this month? | count: Material Request; date this month; use live rows |
| 1657 | How many Material Request last month? | count: Material Request; date last month; use live rows |
| 1658 | Show me Material Request today? | list: Material Request; date today; use live rows |
| 1659 | Show me Material Request yesterday? | list: Material Request; date yesterday; use live rows |
| 1660 | Show me Material Request this month? | list: Material Request; date this month; use live rows |
| 1661 | Show me Material Request last month? | list: Material Request; date last month; use live rows |
| 1662 | Are there any new Material Request today? | list: Material Request; date today; use live rows |
| 1663 | Are there any new Material Request yesterday? | list: Material Request; date yesterday; use live rows |
| 1664 | Are there any new Material Request this month? | list: Material Request; date this month; use live rows |
| 1665 | Are there any new Material Request last month? | list: Material Request; date last month; use live rows |
| 1666 | Show pending Material Request | list: Material Request; pending status |
| 1667 | Did we receive any Material Request today? | list: Material Request; verified date today |
| 1668 | Show yesterday’s Material Request | list: Material Request; date yesterday |
| 1669 | List all Material Request | list: Material Request; all saved dates |
| 1670 | What is the total amount of Material Request this month? | total: Material Request; only verified amounts, if available |
| 1671 | Find records for ABB in Material Request | search/list: Material Request; exact supplied party filter |
| 1672 | Where do I enter a new Material Request? | chat: offer entry for Material Request; require existing create permission |
| 1673 | How do I create Material Request? | chat: guide the existing form and validation |
| 1674 | I need to enter Material Request; where should I start? | chat: offer authorized entry for Material Request |
| 1675 | Prepare a new Material Request form | draft: open an unsaved authorized form; no guessed values |
| 1676 | What fields are in Material Request? | chat: configured fields for Material Request |
| 1677 | What tabs are in Material Request? | chat: configured sections for Material Request |
| 1678 | How do I fill the sections in Material Request? | chat: describe configured sections and required validation for Material Request |
| 1679 | What can I fetch into Material Request? | chat: configured Fetch sources for Material Request |
| 1680 | Which source documents are eligible for Material Request? | chat: configured Fetch sources; eligibility must be checked live |
| 1681 | What comes next after Material Request? | chat: configured next stages, subject to verified status |
| 1682 | Take me to Route Cards | navigate: Route Cards |
| 1683 | Could you open Route Cards? | navigate: Route Cards |
| 1684 | Where is Route Cards? | chat: exact configured menu path for Route Cards |
| 1685 | What is Route Cards? | chat: configured purpose of Route Cards |
| 1686 | Please navigate to Route Cards | navigate: Route Cards |
| 1687 | Show me where to find Route Cards | chat: configured menu path for Route Cards |
| 1688 | How many Route Cards today? | count: Route Cards; date today; use live rows |
| 1689 | How many Route Cards yesterday? | count: Route Cards; date yesterday; use live rows |
| 1690 | How many Route Cards this month? | count: Route Cards; date this month; use live rows |
| 1691 | How many Route Cards last month? | count: Route Cards; date last month; use live rows |
| 1692 | Show me Route Cards today? | list: Route Cards; date today; use live rows |
| 1693 | Show me Route Cards yesterday? | list: Route Cards; date yesterday; use live rows |
| 1694 | Show me Route Cards this month? | list: Route Cards; date this month; use live rows |
| 1695 | Show me Route Cards last month? | list: Route Cards; date last month; use live rows |
| 1696 | Are there any new Route Cards today? | list: Route Cards; date today; use live rows |
| 1697 | Are there any new Route Cards yesterday? | list: Route Cards; date yesterday; use live rows |
| 1698 | Are there any new Route Cards this month? | list: Route Cards; date this month; use live rows |
| 1699 | Are there any new Route Cards last month? | list: Route Cards; date last month; use live rows |
| 1700 | Show pending Route Cards | list: Route Cards; pending status |
| 1701 | Did we receive any Route Cards today? | list: Route Cards; verified date today |
| 1702 | Show yesterday’s Route Cards | list: Route Cards; date yesterday |
| 1703 | List all Route Cards | list: Route Cards; all saved dates |
| 1704 | What is the total amount of Route Cards this month? | total: Route Cards; only verified amounts, if available |
| 1705 | Find records for ABB in Route Cards | search/list: Route Cards; exact supplied party filter |
| 1706 | Where do I enter a new Route Cards? | chat: offer entry for Route Cards; require existing create permission |
| 1707 | How do I create Route Cards? | chat: guide the existing form and validation |
| 1708 | I need to enter Route Cards; where should I start? | chat: offer authorized entry for Route Cards |
| 1709 | Prepare a new Route Cards form | draft: open an unsaved authorized form; no guessed values |
| 1710 | What fields are in Route Cards? | chat: configured fields for Route Cards |
| 1711 | What tabs are in Route Cards? | chat: configured sections for Route Cards |
| 1712 | How do I fill the sections in Route Cards? | chat: describe configured sections and required validation for Route Cards |
| 1713 | What can I fetch into Route Cards? | chat: configured Fetch sources for Route Cards |
| 1714 | Which source documents are eligible for Route Cards? | chat: configured Fetch sources; eligibility must be checked live |
| 1715 | What comes next after Route Cards? | chat: configured next stages, subject to verified status |
| 1716 | Take me to Rejection Note | navigate: Rejection Note |
| 1717 | Could you open Rejection Note? | navigate: Rejection Note |
| 1718 | Where is Rejection Note? | chat: exact configured menu path for Rejection Note |
| 1719 | What is Rejection Note? | chat: configured purpose of Rejection Note |
| 1720 | Please navigate to Rejection Note | navigate: Rejection Note |
| 1721 | Show me where to find Rejection Note | chat: configured menu path for Rejection Note |
| 1722 | How many Rejection Note today? | count: Rejection Note; date today; use live rows |
| 1723 | How many Rejection Note yesterday? | count: Rejection Note; date yesterday; use live rows |
| 1724 | How many Rejection Note this month? | count: Rejection Note; date this month; use live rows |
| 1725 | How many Rejection Note last month? | count: Rejection Note; date last month; use live rows |
| 1726 | Show me Rejection Note today? | list: Rejection Note; date today; use live rows |
| 1727 | Show me Rejection Note yesterday? | list: Rejection Note; date yesterday; use live rows |
| 1728 | Show me Rejection Note this month? | list: Rejection Note; date this month; use live rows |
| 1729 | Show me Rejection Note last month? | list: Rejection Note; date last month; use live rows |
| 1730 | Are there any new Rejection Note today? | list: Rejection Note; date today; use live rows |
| 1731 | Are there any new Rejection Note yesterday? | list: Rejection Note; date yesterday; use live rows |
| 1732 | Are there any new Rejection Note this month? | list: Rejection Note; date this month; use live rows |
| 1733 | Are there any new Rejection Note last month? | list: Rejection Note; date last month; use live rows |
| 1734 | Show pending Rejection Note | list: Rejection Note; pending status |
| 1735 | Did we receive any Rejection Note today? | list: Rejection Note; verified date today |
| 1736 | Show yesterday’s Rejection Note | list: Rejection Note; date yesterday |
| 1737 | List all Rejection Note | list: Rejection Note; all saved dates |
| 1738 | What is the total amount of Rejection Note this month? | total: Rejection Note; only verified amounts, if available |
| 1739 | Find records for ABB in Rejection Note | search/list: Rejection Note; exact supplied party filter |
| 1740 | Where do I enter a new Rejection Note? | chat: offer entry for Rejection Note; require existing create permission |
| 1741 | How do I create Rejection Note? | chat: guide the existing form and validation |
| 1742 | I need to enter Rejection Note; where should I start? | chat: offer authorized entry for Rejection Note |
| 1743 | Prepare a new Rejection Note form | draft: open an unsaved authorized form; no guessed values |
| 1744 | What fields are in Rejection Note? | chat: configured fields for Rejection Note |
| 1745 | What tabs are in Rejection Note? | chat: configured sections for Rejection Note |
| 1746 | How do I fill the sections in Rejection Note? | chat: describe configured sections and required validation for Rejection Note |
| 1747 | Take me to Vendor Payments | navigate: Vendor Payments |
| 1748 | Could you open Vendor Payments? | navigate: Vendor Payments |
| 1749 | Where is Vendor Payments? | chat: exact configured menu path for Vendor Payments |
| 1750 | What is Vendor Payments? | chat: configured purpose of Vendor Payments |
| 1751 | Please navigate to Vendor Payments | navigate: Vendor Payments |
| 1752 | Show me where to find Vendor Payments | chat: configured menu path for Vendor Payments |
| 1753 | Take me to Procurement Planning | navigate: Procurement Planning |
| 1754 | Could you open Procurement Planning? | navigate: Procurement Planning |
| 1755 | Where is Procurement Planning? | chat: exact configured menu path for Procurement Planning |
| 1756 | What is Procurement Planning? | chat: configured purpose of Procurement Planning |
| 1757 | Please navigate to Procurement Planning | navigate: Procurement Planning |
| 1758 | Show me where to find Procurement Planning | chat: configured menu path for Procurement Planning |
| 1759 | How many Procurement Planning today? | count: Procurement Planning; date today; use live rows |
| 1760 | How many Procurement Planning yesterday? | count: Procurement Planning; date yesterday; use live rows |
| 1761 | How many Procurement Planning this month? | count: Procurement Planning; date this month; use live rows |
| 1762 | How many Procurement Planning last month? | count: Procurement Planning; date last month; use live rows |
| 1763 | Show me Procurement Planning today? | list: Procurement Planning; date today; use live rows |
| 1764 | Show me Procurement Planning yesterday? | list: Procurement Planning; date yesterday; use live rows |
| 1765 | Show me Procurement Planning this month? | list: Procurement Planning; date this month; use live rows |
| 1766 | Show me Procurement Planning last month? | list: Procurement Planning; date last month; use live rows |
| 1767 | Are there any new Procurement Planning today? | list: Procurement Planning; date today; use live rows |
| 1768 | Are there any new Procurement Planning yesterday? | list: Procurement Planning; date yesterday; use live rows |
| 1769 | Are there any new Procurement Planning this month? | list: Procurement Planning; date this month; use live rows |
| 1770 | Are there any new Procurement Planning last month? | list: Procurement Planning; date last month; use live rows |
| 1771 | Show pending Procurement Planning | list: Procurement Planning; pending status |
| 1772 | Did we receive any Procurement Planning today? | list: Procurement Planning; verified date today |
| 1773 | Show yesterday’s Procurement Planning | list: Procurement Planning; date yesterday |
| 1774 | List all Procurement Planning | list: Procurement Planning; all saved dates |
| 1775 | What is the total amount of Procurement Planning this month? | total: Procurement Planning; only verified amounts, if available |
| 1776 | Find records for ABB in Procurement Planning | search/list: Procurement Planning; exact supplied party filter |
| 1777 | Where do I enter a new Procurement Planning? | chat: offer entry for Procurement Planning; require existing create permission |
| 1778 | How do I create Procurement Planning? | chat: guide the existing form and validation |
| 1779 | I need to enter Procurement Planning; where should I start? | chat: offer authorized entry for Procurement Planning |
| 1780 | Prepare a new Procurement Planning form | draft: open an unsaved authorized form; no guessed values |
| 1781 | What fields are in Procurement Planning? | chat: configured fields for Procurement Planning |
| 1782 | What tabs are in Procurement Planning? | chat: configured sections for Procurement Planning |
| 1783 | How do I fill the sections in Procurement Planning? | chat: describe configured sections and required validation for Procurement Planning |
| 1784 | What can I fetch into Procurement Planning? | chat: configured Fetch sources for Procurement Planning |
| 1785 | Which source documents are eligible for Procurement Planning? | chat: configured Fetch sources; eligibility must be checked live |
| 1786 | What comes next after Procurement Planning? | chat: configured next stages, subject to verified status |
| 1787 | Take me to Procurement Schedule | navigate: Procurement Schedule |
| 1788 | Could you open Procurement Schedule? | navigate: Procurement Schedule |
| 1789 | Where is Procurement Schedule? | chat: exact configured menu path for Procurement Schedule |
| 1790 | What is Procurement Schedule? | chat: configured purpose of Procurement Schedule |
| 1791 | Please navigate to Procurement Schedule | navigate: Procurement Schedule |
| 1792 | Show me where to find Procurement Schedule | chat: configured menu path for Procurement Schedule |
| 1793 | How many Procurement Schedule today? | count: Procurement Schedule; date today; use live rows |
| 1794 | How many Procurement Schedule yesterday? | count: Procurement Schedule; date yesterday; use live rows |
| 1795 | How many Procurement Schedule this month? | count: Procurement Schedule; date this month; use live rows |
| 1796 | How many Procurement Schedule last month? | count: Procurement Schedule; date last month; use live rows |
| 1797 | Show me Procurement Schedule today? | list: Procurement Schedule; date today; use live rows |
| 1798 | Show me Procurement Schedule yesterday? | list: Procurement Schedule; date yesterday; use live rows |
| 1799 | Show me Procurement Schedule this month? | list: Procurement Schedule; date this month; use live rows |
| 1800 | Show me Procurement Schedule last month? | list: Procurement Schedule; date last month; use live rows |
| 1801 | Are there any new Procurement Schedule today? | list: Procurement Schedule; date today; use live rows |
| 1802 | Are there any new Procurement Schedule yesterday? | list: Procurement Schedule; date yesterday; use live rows |
| 1803 | Are there any new Procurement Schedule this month? | list: Procurement Schedule; date this month; use live rows |
| 1804 | Are there any new Procurement Schedule last month? | list: Procurement Schedule; date last month; use live rows |
| 1805 | Show pending Procurement Schedule | list: Procurement Schedule; pending status |
| 1806 | Did we receive any Procurement Schedule today? | list: Procurement Schedule; verified date today |
| 1807 | Show yesterday’s Procurement Schedule | list: Procurement Schedule; date yesterday |
| 1808 | List all Procurement Schedule | list: Procurement Schedule; all saved dates |
| 1809 | What is the total amount of Procurement Schedule this month? | total: Procurement Schedule; only verified amounts, if available |
| 1810 | Find records for ABB in Procurement Schedule | search/list: Procurement Schedule; exact supplied party filter |
| 1811 | Where do I enter a new Procurement Schedule? | chat: offer entry for Procurement Schedule; require existing create permission |
| 1812 | How do I create Procurement Schedule? | chat: guide the existing form and validation |
| 1813 | I need to enter Procurement Schedule; where should I start? | chat: offer authorized entry for Procurement Schedule |
| 1814 | Prepare a new Procurement Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1815 | What fields are in Procurement Schedule? | chat: configured fields for Procurement Schedule |
| 1816 | What tabs are in Procurement Schedule? | chat: configured sections for Procurement Schedule |
| 1817 | How do I fill the sections in Procurement Schedule? | chat: describe configured sections and required validation for Procurement Schedule |
| 1818 | What can I fetch into Procurement Schedule? | chat: configured Fetch sources for Procurement Schedule |
| 1819 | Which source documents are eligible for Procurement Schedule? | chat: configured Fetch sources; eligibility must be checked live |
| 1820 | What comes next after Procurement Schedule? | chat: configured next stages, subject to verified status |
| 1821 | Take me to Production Schedule | navigate: Production Schedule |
| 1822 | Could you open Production Schedule? | navigate: Production Schedule |
| 1823 | Where is Production Schedule? | chat: exact configured menu path for Production Schedule |
| 1824 | What is Production Schedule? | chat: configured purpose of Production Schedule |
| 1825 | Please navigate to Production Schedule | navigate: Production Schedule |
| 1826 | Show me where to find Production Schedule | chat: configured menu path for Production Schedule |
| 1827 | How many Production Schedule today? | count: Production Schedule; date today; use live rows |
| 1828 | How many Production Schedule yesterday? | count: Production Schedule; date yesterday; use live rows |
| 1829 | How many Production Schedule this month? | count: Production Schedule; date this month; use live rows |
| 1830 | How many Production Schedule last month? | count: Production Schedule; date last month; use live rows |
| 1831 | Show me Production Schedule today? | list: Production Schedule; date today; use live rows |
| 1832 | Show me Production Schedule yesterday? | list: Production Schedule; date yesterday; use live rows |
| 1833 | Show me Production Schedule this month? | list: Production Schedule; date this month; use live rows |
| 1834 | Show me Production Schedule last month? | list: Production Schedule; date last month; use live rows |
| 1835 | Are there any new Production Schedule today? | list: Production Schedule; date today; use live rows |
| 1836 | Are there any new Production Schedule yesterday? | list: Production Schedule; date yesterday; use live rows |
| 1837 | Are there any new Production Schedule this month? | list: Production Schedule; date this month; use live rows |
| 1838 | Are there any new Production Schedule last month? | list: Production Schedule; date last month; use live rows |
| 1839 | Show pending Production Schedule | list: Production Schedule; pending status |
| 1840 | Did we receive any Production Schedule today? | list: Production Schedule; verified date today |
| 1841 | Show yesterday’s Production Schedule | list: Production Schedule; date yesterday |
| 1842 | List all Production Schedule | list: Production Schedule; all saved dates |
| 1843 | What is the total amount of Production Schedule this month? | total: Production Schedule; only verified amounts, if available |
| 1844 | Find records for ABB in Production Schedule | search/list: Production Schedule; exact supplied party filter |
| 1845 | Where do I enter a new Production Schedule? | chat: offer entry for Production Schedule; require existing create permission |
| 1846 | How do I create Production Schedule? | chat: guide the existing form and validation |
| 1847 | I need to enter Production Schedule; where should I start? | chat: offer authorized entry for Production Schedule |
| 1848 | Prepare a new Production Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1849 | What fields are in Production Schedule? | chat: configured fields for Production Schedule |
| 1850 | What tabs are in Production Schedule? | chat: configured sections for Production Schedule |
| 1851 | How do I fill the sections in Production Schedule? | chat: describe configured sections and required validation for Production Schedule |
| 1852 | What can I fetch into Production Schedule? | chat: configured Fetch sources for Production Schedule |
| 1853 | Which source documents are eligible for Production Schedule? | chat: configured Fetch sources; eligibility must be checked live |
| 1854 | What comes next after Production Schedule? | chat: configured next stages, subject to verified status |
| 1855 | Take me to Dispatch Schedule | navigate: Dispatch Schedule |
| 1856 | Could you open Dispatch Schedule? | navigate: Dispatch Schedule |
| 1857 | Where is Dispatch Schedule? | chat: exact configured menu path for Dispatch Schedule |
| 1858 | What is Dispatch Schedule? | chat: configured purpose of Dispatch Schedule |
| 1859 | Please navigate to Dispatch Schedule | navigate: Dispatch Schedule |
| 1860 | Show me where to find Dispatch Schedule | chat: configured menu path for Dispatch Schedule |
| 1861 | How many Dispatch Schedule today? | count: Dispatch Schedule; date today; use live rows |
| 1862 | How many Dispatch Schedule yesterday? | count: Dispatch Schedule; date yesterday; use live rows |
| 1863 | How many Dispatch Schedule this month? | count: Dispatch Schedule; date this month; use live rows |
| 1864 | How many Dispatch Schedule last month? | count: Dispatch Schedule; date last month; use live rows |
| 1865 | Show me Dispatch Schedule today? | list: Dispatch Schedule; date today; use live rows |
| 1866 | Show me Dispatch Schedule yesterday? | list: Dispatch Schedule; date yesterday; use live rows |
| 1867 | Show me Dispatch Schedule this month? | list: Dispatch Schedule; date this month; use live rows |
| 1868 | Show me Dispatch Schedule last month? | list: Dispatch Schedule; date last month; use live rows |
| 1869 | Are there any new Dispatch Schedule today? | list: Dispatch Schedule; date today; use live rows |
| 1870 | Are there any new Dispatch Schedule yesterday? | list: Dispatch Schedule; date yesterday; use live rows |
| 1871 | Are there any new Dispatch Schedule this month? | list: Dispatch Schedule; date this month; use live rows |
| 1872 | Are there any new Dispatch Schedule last month? | list: Dispatch Schedule; date last month; use live rows |
| 1873 | Show pending Dispatch Schedule | list: Dispatch Schedule; pending status |
| 1874 | Did we receive any Dispatch Schedule today? | list: Dispatch Schedule; verified date today |
| 1875 | Show yesterday’s Dispatch Schedule | list: Dispatch Schedule; date yesterday |
| 1876 | List all Dispatch Schedule | list: Dispatch Schedule; all saved dates |
| 1877 | What is the total amount of Dispatch Schedule this month? | total: Dispatch Schedule; only verified amounts, if available |
| 1878 | Find records for ABB in Dispatch Schedule | search/list: Dispatch Schedule; exact supplied party filter |
| 1879 | Where do I enter a new Dispatch Schedule? | chat: offer entry for Dispatch Schedule; require existing create permission |
| 1880 | How do I create Dispatch Schedule? | chat: guide the existing form and validation |
| 1881 | I need to enter Dispatch Schedule; where should I start? | chat: offer authorized entry for Dispatch Schedule |
| 1882 | Prepare a new Dispatch Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1883 | What fields are in Dispatch Schedule? | chat: configured fields for Dispatch Schedule |
| 1884 | What tabs are in Dispatch Schedule? | chat: configured sections for Dispatch Schedule |
| 1885 | How do I fill the sections in Dispatch Schedule? | chat: describe configured sections and required validation for Dispatch Schedule |
| 1886 | What can I fetch into Dispatch Schedule? | chat: configured Fetch sources for Dispatch Schedule |
| 1887 | Which source documents are eligible for Dispatch Schedule? | chat: configured Fetch sources; eligibility must be checked live |
| 1888 | What comes next after Dispatch Schedule? | chat: configured next stages, subject to verified status |
| 1889 | Take me to Project Planning | navigate: Project Planning |
| 1890 | Could you open Project Planning? | navigate: Project Planning |
| 1891 | Where is Project Planning? | chat: exact configured menu path for Project Planning |
| 1892 | What is Project Planning? | chat: configured purpose of Project Planning |
| 1893 | Please navigate to Project Planning | navigate: Project Planning |
| 1894 | Show me where to find Project Planning | chat: configured menu path for Project Planning |
| 1895 | How many Project Planning today? | count: Project Planning; date today; use live rows |
| 1896 | How many Project Planning yesterday? | count: Project Planning; date yesterday; use live rows |
| 1897 | How many Project Planning this month? | count: Project Planning; date this month; use live rows |
| 1898 | How many Project Planning last month? | count: Project Planning; date last month; use live rows |
| 1899 | Show me Project Planning today? | list: Project Planning; date today; use live rows |
| 1900 | Show me Project Planning yesterday? | list: Project Planning; date yesterday; use live rows |
| 1901 | Show me Project Planning this month? | list: Project Planning; date this month; use live rows |
| 1902 | Show me Project Planning last month? | list: Project Planning; date last month; use live rows |
| 1903 | Are there any new Project Planning today? | list: Project Planning; date today; use live rows |
| 1904 | Are there any new Project Planning yesterday? | list: Project Planning; date yesterday; use live rows |
| 1905 | Are there any new Project Planning this month? | list: Project Planning; date this month; use live rows |
| 1906 | Are there any new Project Planning last month? | list: Project Planning; date last month; use live rows |
| 1907 | Show pending Project Planning | list: Project Planning; pending status |
| 1908 | Did we receive any Project Planning today? | list: Project Planning; verified date today |
| 1909 | Show yesterday’s Project Planning | list: Project Planning; date yesterday |
| 1910 | List all Project Planning | list: Project Planning; all saved dates |
| 1911 | What is the total amount of Project Planning this month? | total: Project Planning; only verified amounts, if available |
| 1912 | Find records for ABB in Project Planning | search/list: Project Planning; exact supplied party filter |
| 1913 | Where do I enter a new Project Planning? | chat: offer entry for Project Planning; require existing create permission |
| 1914 | How do I create Project Planning? | chat: guide the existing form and validation |
| 1915 | I need to enter Project Planning; where should I start? | chat: offer authorized entry for Project Planning |
| 1916 | Prepare a new Project Planning form | draft: open an unsaved authorized form; no guessed values |
| 1917 | What fields are in Project Planning? | chat: configured fields for Project Planning |
| 1918 | What tabs are in Project Planning? | chat: configured sections for Project Planning |
| 1919 | How do I fill the sections in Project Planning? | chat: describe configured sections and required validation for Project Planning |
| 1920 | What can I fetch into Project Planning? | chat: configured Fetch sources for Project Planning |
| 1921 | Which source documents are eligible for Project Planning? | chat: configured Fetch sources; eligibility must be checked live |
| 1922 | What comes next after Project Planning? | chat: configured next stages, subject to verified status |
| 1923 | Take me to Pick Slip | navigate: Pick Slip |
| 1924 | Could you open Pick Slip? | navigate: Pick Slip |
| 1925 | Where is Pick Slip? | chat: exact configured menu path for Pick Slip |
| 1926 | What is Pick Slip? | chat: configured purpose of Pick Slip |
| 1927 | Please navigate to Pick Slip | navigate: Pick Slip |
| 1928 | Show me where to find Pick Slip | chat: configured menu path for Pick Slip |
| 1929 | How many Pick Slip today? | count: Pick Slip; date today; use live rows |
| 1930 | How many Pick Slip yesterday? | count: Pick Slip; date yesterday; use live rows |
| 1931 | How many Pick Slip this month? | count: Pick Slip; date this month; use live rows |
| 1932 | How many Pick Slip last month? | count: Pick Slip; date last month; use live rows |
| 1933 | Show me Pick Slip today? | list: Pick Slip; date today; use live rows |
| 1934 | Show me Pick Slip yesterday? | list: Pick Slip; date yesterday; use live rows |
| 1935 | Show me Pick Slip this month? | list: Pick Slip; date this month; use live rows |
| 1936 | Show me Pick Slip last month? | list: Pick Slip; date last month; use live rows |
| 1937 | Are there any new Pick Slip today? | list: Pick Slip; date today; use live rows |
| 1938 | Are there any new Pick Slip yesterday? | list: Pick Slip; date yesterday; use live rows |
| 1939 | Are there any new Pick Slip this month? | list: Pick Slip; date this month; use live rows |
| 1940 | Are there any new Pick Slip last month? | list: Pick Slip; date last month; use live rows |
| 1941 | Show pending Pick Slip | list: Pick Slip; pending status |
| 1942 | Did we receive any Pick Slip today? | list: Pick Slip; verified date today |
| 1943 | Show yesterday’s Pick Slip | list: Pick Slip; date yesterday |
| 1944 | List all Pick Slip | list: Pick Slip; all saved dates |
| 1945 | What is the total amount of Pick Slip this month? | total: Pick Slip; only verified amounts, if available |
| 1946 | Find records for ABB in Pick Slip | search/list: Pick Slip; exact supplied party filter |
| 1947 | Where do I enter a new Pick Slip? | chat: offer entry for Pick Slip; require existing create permission |
| 1948 | How do I create Pick Slip? | chat: guide the existing form and validation |
| 1949 | I need to enter Pick Slip; where should I start? | chat: offer authorized entry for Pick Slip |
| 1950 | Prepare a new Pick Slip form | draft: open an unsaved authorized form; no guessed values |
| 1951 | What fields are in Pick Slip? | chat: configured fields for Pick Slip |
| 1952 | What tabs are in Pick Slip? | chat: configured sections for Pick Slip |
| 1953 | How do I fill the sections in Pick Slip? | chat: describe configured sections and required validation for Pick Slip |
| 1954 | What can I fetch into Pick Slip? | chat: configured Fetch sources for Pick Slip |
| 1955 | Which source documents are eligible for Pick Slip? | chat: configured Fetch sources; eligibility must be checked live |
| 1956 | What comes next after Pick Slip? | chat: configured next stages, subject to verified status |
| 1957 | Take me to Put Away | navigate: Put Away |
| 1958 | Could you open Put Away? | navigate: Put Away |
| 1959 | Where is Put Away? | chat: exact configured menu path for Put Away |
| 1960 | What is Put Away? | chat: configured purpose of Put Away |
| 1961 | Please navigate to Put Away | navigate: Put Away |
| 1962 | Show me where to find Put Away | chat: configured menu path for Put Away |
| 1963 | How many Put Away today? | count: Put Away; date today; use live rows |
| 1964 | How many Put Away yesterday? | count: Put Away; date yesterday; use live rows |
| 1965 | How many Put Away this month? | count: Put Away; date this month; use live rows |
| 1966 | How many Put Away last month? | count: Put Away; date last month; use live rows |
| 1967 | Show me Put Away today? | list: Put Away; date today; use live rows |
| 1968 | Show me Put Away yesterday? | list: Put Away; date yesterday; use live rows |
| 1969 | Show me Put Away this month? | list: Put Away; date this month; use live rows |
| 1970 | Show me Put Away last month? | list: Put Away; date last month; use live rows |
| 1971 | Are there any new Put Away today? | list: Put Away; date today; use live rows |
| 1972 | Are there any new Put Away yesterday? | list: Put Away; date yesterday; use live rows |
| 1973 | Are there any new Put Away this month? | list: Put Away; date this month; use live rows |
| 1974 | Are there any new Put Away last month? | list: Put Away; date last month; use live rows |
| 1975 | Show pending Put Away | list: Put Away; pending status |
| 1976 | Did we receive any Put Away today? | list: Put Away; verified date today |
| 1977 | Show yesterday’s Put Away | list: Put Away; date yesterday |
| 1978 | List all Put Away | list: Put Away; all saved dates |
| 1979 | What is the total amount of Put Away this month? | total: Put Away; only verified amounts, if available |
| 1980 | Find records for ABB in Put Away | search/list: Put Away; exact supplied party filter |
| 1981 | Where do I enter a new Put Away? | chat: offer entry for Put Away; require existing create permission |
| 1982 | How do I create Put Away? | chat: guide the existing form and validation |
| 1983 | I need to enter Put Away; where should I start? | chat: offer authorized entry for Put Away |
| 1984 | Prepare a new Put Away form | draft: open an unsaved authorized form; no guessed values |
| 1985 | What fields are in Put Away? | chat: configured fields for Put Away |
| 1986 | What tabs are in Put Away? | chat: configured sections for Put Away |
| 1987 | How do I fill the sections in Put Away? | chat: describe configured sections and required validation for Put Away |
| 1988 | What can I fetch into Put Away? | chat: configured Fetch sources for Put Away |
| 1989 | Which source documents are eligible for Put Away? | chat: configured Fetch sources; eligibility must be checked live |
| 1990 | Take me to In-process QC | navigate: In-process QC |
| 1991 | Could you open In-process QC? | navigate: In-process QC |
| 1992 | Where is In-process QC? | chat: exact configured menu path for In-process QC |
| 1993 | What is In-process QC? | chat: configured purpose of In-process QC |
| 1994 | Please navigate to In-process QC | navigate: In-process QC |
| 1995 | Show me where to find In-process QC | chat: configured menu path for In-process QC |
| 1996 | How many In-process QC today? | count: In-process QC; date today; use live rows |
| 1997 | How many In-process QC yesterday? | count: In-process QC; date yesterday; use live rows |
| 1998 | How many In-process QC this month? | count: In-process QC; date this month; use live rows |
| 1999 | How many In-process QC last month? | count: In-process QC; date last month; use live rows |
| 2000 | Show me In-process QC today? | list: In-process QC; date today; use live rows |
| 2001 | Show me In-process QC yesterday? | list: In-process QC; date yesterday; use live rows |
| 2002 | Show me In-process QC this month? | list: In-process QC; date this month; use live rows |
| 2003 | Show me In-process QC last month? | list: In-process QC; date last month; use live rows |
| 2004 | Are there any new In-process QC today? | list: In-process QC; date today; use live rows |
| 2005 | Are there any new In-process QC yesterday? | list: In-process QC; date yesterday; use live rows |
| 2006 | Are there any new In-process QC this month? | list: In-process QC; date this month; use live rows |
| 2007 | Are there any new In-process QC last month? | list: In-process QC; date last month; use live rows |
| 2008 | Show pending In-process QC | list: In-process QC; pending status |
| 2009 | Did we receive any In-process QC today? | list: In-process QC; verified date today |
| 2010 | Show yesterday’s In-process QC | list: In-process QC; date yesterday |
| 2011 | List all In-process QC | list: In-process QC; all saved dates |
| 2012 | What is the total amount of In-process QC this month? | total: In-process QC; only verified amounts, if available |
| 2013 | Find records for ABB in In-process QC | search/list: In-process QC; exact supplied party filter |
| 2014 | Where do I enter a new In-process QC? | chat: offer entry for In-process QC; require existing create permission |
| 2015 | How do I create In-process QC? | chat: guide the existing form and validation |
| 2016 | I need to enter In-process QC; where should I start? | chat: offer authorized entry for In-process QC |
| 2017 | Prepare a new In-process QC form | draft: open an unsaved authorized form; no guessed values |
| 2018 | What fields are in In-process QC? | chat: configured fields for In-process QC |
| 2019 | What tabs are in In-process QC? | chat: configured sections for In-process QC |
| 2020 | How do I fill the sections in In-process QC? | chat: describe configured sections and required validation for In-process QC |
| 2021 | What can I fetch into In-process QC? | chat: configured Fetch sources for In-process QC |
| 2022 | Which source documents are eligible for In-process QC? | chat: configured Fetch sources; eligibility must be checked live |
| 2023 | Take me to Job Work QC | navigate: Job Work QC |
| 2024 | Could you open Job Work QC? | navigate: Job Work QC |
| 2025 | Where is Job Work QC? | chat: exact configured menu path for Job Work QC |
| 2026 | What is Job Work QC? | chat: configured purpose of Job Work QC |
| 2027 | Please navigate to Job Work QC | navigate: Job Work QC |
| 2028 | Show me where to find Job Work QC | chat: configured menu path for Job Work QC |
| 2029 | How many Job Work QC today? | count: Job Work QC; date today; use live rows |
| 2030 | How many Job Work QC yesterday? | count: Job Work QC; date yesterday; use live rows |
| 2031 | How many Job Work QC this month? | count: Job Work QC; date this month; use live rows |
| 2032 | How many Job Work QC last month? | count: Job Work QC; date last month; use live rows |
| 2033 | Show me Job Work QC today? | list: Job Work QC; date today; use live rows |
| 2034 | Show me Job Work QC yesterday? | list: Job Work QC; date yesterday; use live rows |
| 2035 | Show me Job Work QC this month? | list: Job Work QC; date this month; use live rows |
| 2036 | Show me Job Work QC last month? | list: Job Work QC; date last month; use live rows |
| 2037 | Are there any new Job Work QC today? | list: Job Work QC; date today; use live rows |
| 2038 | Are there any new Job Work QC yesterday? | list: Job Work QC; date yesterday; use live rows |
| 2039 | Are there any new Job Work QC this month? | list: Job Work QC; date this month; use live rows |
| 2040 | Are there any new Job Work QC last month? | list: Job Work QC; date last month; use live rows |
| 2041 | Show pending Job Work QC | list: Job Work QC; pending status |
| 2042 | Did we receive any Job Work QC today? | list: Job Work QC; verified date today |
| 2043 | Show yesterday’s Job Work QC | list: Job Work QC; date yesterday |
| 2044 | List all Job Work QC | list: Job Work QC; all saved dates |
| 2045 | What is the total amount of Job Work QC this month? | total: Job Work QC; only verified amounts, if available |
| 2046 | Find records for ABB in Job Work QC | search/list: Job Work QC; exact supplied party filter |
| 2047 | Where do I enter a new Job Work QC? | chat: offer entry for Job Work QC; require existing create permission |
| 2048 | How do I create Job Work QC? | chat: guide the existing form and validation |
| 2049 | I need to enter Job Work QC; where should I start? | chat: offer authorized entry for Job Work QC |
| 2050 | Prepare a new Job Work QC form | draft: open an unsaved authorized form; no guessed values |
| 2051 | What fields are in Job Work QC? | chat: configured fields for Job Work QC |
| 2052 | What tabs are in Job Work QC? | chat: configured sections for Job Work QC |
| 2053 | How do I fill the sections in Job Work QC? | chat: describe configured sections and required validation for Job Work QC |
| 2054 | What can I fetch into Job Work QC? | chat: configured Fetch sources for Job Work QC |
| 2055 | Which source documents are eligible for Job Work QC? | chat: configured Fetch sources; eligibility must be checked live |
| 2056 | Take me to Import Purchase | navigate: Import Purchase |
| 2057 | Could you open Import Purchase? | navigate: Import Purchase |
| 2058 | Where is Import Purchase? | chat: exact configured menu path for Import Purchase |
| 2059 | What is Import Purchase? | chat: configured purpose of Import Purchase |
| 2060 | Please navigate to Import Purchase | navigate: Import Purchase |
| 2061 | Show me where to find Import Purchase | chat: configured menu path for Import Purchase |
| 2062 | How many Import Purchase today? | count: Import Purchase; date today; use live rows |
| 2063 | How many Import Purchase yesterday? | count: Import Purchase; date yesterday; use live rows |
| 2064 | How many Import Purchase this month? | count: Import Purchase; date this month; use live rows |
| 2065 | How many Import Purchase last month? | count: Import Purchase; date last month; use live rows |
| 2066 | Show me Import Purchase today? | list: Import Purchase; date today; use live rows |
| 2067 | Show me Import Purchase yesterday? | list: Import Purchase; date yesterday; use live rows |
| 2068 | Show me Import Purchase this month? | list: Import Purchase; date this month; use live rows |
| 2069 | Show me Import Purchase last month? | list: Import Purchase; date last month; use live rows |
| 2070 | Are there any new Import Purchase today? | list: Import Purchase; date today; use live rows |
| 2071 | Are there any new Import Purchase yesterday? | list: Import Purchase; date yesterday; use live rows |
| 2072 | Are there any new Import Purchase this month? | list: Import Purchase; date this month; use live rows |
| 2073 | Are there any new Import Purchase last month? | list: Import Purchase; date last month; use live rows |
| 2074 | Show pending Import Purchase | list: Import Purchase; pending status |
| 2075 | Did we receive any Import Purchase today? | list: Import Purchase; verified date today |
| 2076 | Show yesterday’s Import Purchase | list: Import Purchase; date yesterday |
| 2077 | List all Import Purchase | list: Import Purchase; all saved dates |
| 2078 | What is the total amount of Import Purchase this month? | total: Import Purchase; only verified amounts, if available |
| 2079 | Find records for ABB in Import Purchase | search/list: Import Purchase; exact supplied party filter |
| 2080 | Where do I enter a new Import Purchase? | chat: offer entry for Import Purchase; require existing create permission |
| 2081 | How do I create Import Purchase? | chat: guide the existing form and validation |
| 2082 | I need to enter Import Purchase; where should I start? | chat: offer authorized entry for Import Purchase |
| 2083 | Prepare a new Import Purchase form | draft: open an unsaved authorized form; no guessed values |
| 2084 | What fields are in Import Purchase? | chat: configured fields for Import Purchase |
| 2085 | What tabs are in Import Purchase? | chat: configured sections for Import Purchase |
| 2086 | How do I fill the sections in Import Purchase? | chat: describe configured sections and required validation for Import Purchase |
| 2087 | What can I fetch into Import Purchase? | chat: configured Fetch sources for Import Purchase |
| 2088 | Which source documents are eligible for Import Purchase? | chat: configured Fetch sources; eligibility must be checked live |
| 2089 | What comes next after Import Purchase? | chat: configured next stages, subject to verified status |
| 2090 | Take me to BOM-Based Work Order | navigate: BOM-Based Work Order |
| 2091 | Could you open BOM-Based Work Order? | navigate: BOM-Based Work Order |
| 2092 | Where is BOM-Based Work Order? | chat: exact configured menu path for BOM-Based Work Order |
| 2093 | What is BOM-Based Work Order? | chat: configured purpose of BOM-Based Work Order |
| 2094 | Please navigate to BOM-Based Work Order | navigate: BOM-Based Work Order |
| 2095 | Show me where to find BOM-Based Work Order | chat: configured menu path for BOM-Based Work Order |
| 2096 | How many BOM-Based Work Order today? | count: BOM-Based Work Order; date today; use live rows |
| 2097 | How many BOM-Based Work Order yesterday? | count: BOM-Based Work Order; date yesterday; use live rows |
| 2098 | How many BOM-Based Work Order this month? | count: BOM-Based Work Order; date this month; use live rows |
| 2099 | How many BOM-Based Work Order last month? | count: BOM-Based Work Order; date last month; use live rows |
| 2100 | Show me BOM-Based Work Order today? | list: BOM-Based Work Order; date today; use live rows |
| 2101 | Show me BOM-Based Work Order yesterday? | list: BOM-Based Work Order; date yesterday; use live rows |
| 2102 | Show me BOM-Based Work Order this month? | list: BOM-Based Work Order; date this month; use live rows |
| 2103 | Show me BOM-Based Work Order last month? | list: BOM-Based Work Order; date last month; use live rows |
| 2104 | Are there any new BOM-Based Work Order today? | list: BOM-Based Work Order; date today; use live rows |
| 2105 | Are there any new BOM-Based Work Order yesterday? | list: BOM-Based Work Order; date yesterday; use live rows |
| 2106 | Are there any new BOM-Based Work Order this month? | list: BOM-Based Work Order; date this month; use live rows |
| 2107 | Are there any new BOM-Based Work Order last month? | list: BOM-Based Work Order; date last month; use live rows |
| 2108 | Show pending BOM-Based Work Order | list: BOM-Based Work Order; pending status |
| 2109 | Did we receive any BOM-Based Work Order today? | list: BOM-Based Work Order; verified date today |
| 2110 | Show yesterday’s BOM-Based Work Order | list: BOM-Based Work Order; date yesterday |
| 2111 | List all BOM-Based Work Order | list: BOM-Based Work Order; all saved dates |
| 2112 | What is the total amount of BOM-Based Work Order this month? | total: BOM-Based Work Order; only verified amounts, if available |
| 2113 | Find records for ABB in BOM-Based Work Order | search/list: BOM-Based Work Order; exact supplied party filter |
| 2114 | Where do I enter a new BOM-Based Work Order? | chat: offer entry for BOM-Based Work Order; require existing create permission |
| 2115 | How do I create BOM-Based Work Order? | chat: guide the existing form and validation |
| 2116 | I need to enter BOM-Based Work Order; where should I start? | chat: offer authorized entry for BOM-Based Work Order |
| 2117 | Prepare a new BOM-Based Work Order form | draft: open an unsaved authorized form; no guessed values |
| 2118 | What fields are in BOM-Based Work Order? | chat: configured fields for BOM-Based Work Order |
| 2119 | What tabs are in BOM-Based Work Order? | chat: configured sections for BOM-Based Work Order |
| 2120 | How do I fill the sections in BOM-Based Work Order? | chat: describe configured sections and required validation for BOM-Based Work Order |
| 2121 | What comes next after BOM-Based Work Order? | chat: configured next stages, subject to verified status |
| 2122 | Take me to Input to Production | navigate: Input to Production |
| 2123 | Could you open Input to Production? | navigate: Input to Production |
| 2124 | Where is Input to Production? | chat: exact configured menu path for Input to Production |
| 2125 | What is Input to Production? | chat: configured purpose of Input to Production |
| 2126 | Please navigate to Input to Production | navigate: Input to Production |
| 2127 | Show me where to find Input to Production | chat: configured menu path for Input to Production |
| 2128 | How many Input to Production today? | count: Input to Production; date today; use live rows |
| 2129 | How many Input to Production yesterday? | count: Input to Production; date yesterday; use live rows |
| 2130 | How many Input to Production this month? | count: Input to Production; date this month; use live rows |
| 2131 | How many Input to Production last month? | count: Input to Production; date last month; use live rows |
| 2132 | Show me Input to Production today? | list: Input to Production; date today; use live rows |
| 2133 | Show me Input to Production yesterday? | list: Input to Production; date yesterday; use live rows |
| 2134 | Show me Input to Production this month? | list: Input to Production; date this month; use live rows |
| 2135 | Show me Input to Production last month? | list: Input to Production; date last month; use live rows |
| 2136 | Are there any new Input to Production today? | list: Input to Production; date today; use live rows |
| 2137 | Are there any new Input to Production yesterday? | list: Input to Production; date yesterday; use live rows |
| 2138 | Are there any new Input to Production this month? | list: Input to Production; date this month; use live rows |
| 2139 | Are there any new Input to Production last month? | list: Input to Production; date last month; use live rows |
| 2140 | Show pending Input to Production | list: Input to Production; pending status |
| 2141 | Did we receive any Input to Production today? | list: Input to Production; verified date today |
| 2142 | Show yesterday’s Input to Production | list: Input to Production; date yesterday |
| 2143 | List all Input to Production | list: Input to Production; all saved dates |
| 2144 | What is the total amount of Input to Production this month? | total: Input to Production; only verified amounts, if available |
| 2145 | Find records for ABB in Input to Production | search/list: Input to Production; exact supplied party filter |
| 2146 | Where do I enter a new Input to Production? | chat: offer entry for Input to Production; require existing create permission |
| 2147 | How do I create Input to Production? | chat: guide the existing form and validation |
| 2148 | I need to enter Input to Production; where should I start? | chat: offer authorized entry for Input to Production |
| 2149 | Prepare a new Input to Production form | draft: open an unsaved authorized form; no guessed values |
| 2150 | What fields are in Input to Production? | chat: configured fields for Input to Production |
| 2151 | What tabs are in Input to Production? | chat: configured sections for Input to Production |
| 2152 | How do I fill the sections in Input to Production? | chat: describe configured sections and required validation for Input to Production |
| 2153 | What can I fetch into Input to Production? | chat: configured Fetch sources for Input to Production |
| 2154 | Which source documents are eligible for Input to Production? | chat: configured Fetch sources; eligibility must be checked live |
| 2155 | What comes next after Input to Production? | chat: configured next stages, subject to verified status |
| 2156 | Take me to Stage Consumption | navigate: Stage Consumption |
| 2157 | Could you open Stage Consumption? | navigate: Stage Consumption |
| 2158 | Where is Stage Consumption? | chat: exact configured menu path for Stage Consumption |
| 2159 | What is Stage Consumption? | chat: configured purpose of Stage Consumption |
| 2160 | Please navigate to Stage Consumption | navigate: Stage Consumption |
| 2161 | Show me where to find Stage Consumption | chat: configured menu path for Stage Consumption |
| 2162 | How many Stage Consumption today? | count: Stage Consumption; date today; use live rows |
| 2163 | How many Stage Consumption yesterday? | count: Stage Consumption; date yesterday; use live rows |
| 2164 | How many Stage Consumption this month? | count: Stage Consumption; date this month; use live rows |
| 2165 | How many Stage Consumption last month? | count: Stage Consumption; date last month; use live rows |
| 2166 | Show me Stage Consumption today? | list: Stage Consumption; date today; use live rows |
| 2167 | Show me Stage Consumption yesterday? | list: Stage Consumption; date yesterday; use live rows |
| 2168 | Show me Stage Consumption this month? | list: Stage Consumption; date this month; use live rows |
| 2169 | Show me Stage Consumption last month? | list: Stage Consumption; date last month; use live rows |
| 2170 | Are there any new Stage Consumption today? | list: Stage Consumption; date today; use live rows |
| 2171 | Are there any new Stage Consumption yesterday? | list: Stage Consumption; date yesterday; use live rows |
| 2172 | Are there any new Stage Consumption this month? | list: Stage Consumption; date this month; use live rows |
| 2173 | Are there any new Stage Consumption last month? | list: Stage Consumption; date last month; use live rows |
| 2174 | Show pending Stage Consumption | list: Stage Consumption; pending status |
| 2175 | Did we receive any Stage Consumption today? | list: Stage Consumption; verified date today |
| 2176 | Show yesterday’s Stage Consumption | list: Stage Consumption; date yesterday |
| 2177 | List all Stage Consumption | list: Stage Consumption; all saved dates |
| 2178 | What is the total amount of Stage Consumption this month? | total: Stage Consumption; only verified amounts, if available |
| 2179 | Find records for ABB in Stage Consumption | search/list: Stage Consumption; exact supplied party filter |
| 2180 | Where do I enter a new Stage Consumption? | chat: offer entry for Stage Consumption; require existing create permission |
| 2181 | How do I create Stage Consumption? | chat: guide the existing form and validation |
| 2182 | I need to enter Stage Consumption; where should I start? | chat: offer authorized entry for Stage Consumption |
| 2183 | Prepare a new Stage Consumption form | draft: open an unsaved authorized form; no guessed values |
| 2184 | What fields are in Stage Consumption? | chat: configured fields for Stage Consumption |
| 2185 | What tabs are in Stage Consumption? | chat: configured sections for Stage Consumption |
| 2186 | How do I fill the sections in Stage Consumption? | chat: describe configured sections and required validation for Stage Consumption |
| 2187 | What can I fetch into Stage Consumption? | chat: configured Fetch sources for Stage Consumption |
| 2188 | Which source documents are eligible for Stage Consumption? | chat: configured Fetch sources; eligibility must be checked live |
| 2189 | What comes next after Stage Consumption? | chat: configured next stages, subject to verified status |
| 2190 | Take me to Stage Receipt | navigate: Stage Receipt |
| 2191 | Could you open Stage Receipt? | navigate: Stage Receipt |
| 2192 | Where is Stage Receipt? | chat: exact configured menu path for Stage Receipt |
| 2193 | What is Stage Receipt? | chat: configured purpose of Stage Receipt |
| 2194 | Please navigate to Stage Receipt | navigate: Stage Receipt |
| 2195 | Show me where to find Stage Receipt | chat: configured menu path for Stage Receipt |
| 2196 | How many Stage Receipt today? | count: Stage Receipt; date today; use live rows |
| 2197 | How many Stage Receipt yesterday? | count: Stage Receipt; date yesterday; use live rows |
| 2198 | How many Stage Receipt this month? | count: Stage Receipt; date this month; use live rows |
| 2199 | How many Stage Receipt last month? | count: Stage Receipt; date last month; use live rows |
| 2200 | Show me Stage Receipt today? | list: Stage Receipt; date today; use live rows |
| 2201 | Show me Stage Receipt yesterday? | list: Stage Receipt; date yesterday; use live rows |
| 2202 | Show me Stage Receipt this month? | list: Stage Receipt; date this month; use live rows |
| 2203 | Show me Stage Receipt last month? | list: Stage Receipt; date last month; use live rows |
| 2204 | Are there any new Stage Receipt today? | list: Stage Receipt; date today; use live rows |
| 2205 | Are there any new Stage Receipt yesterday? | list: Stage Receipt; date yesterday; use live rows |
| 2206 | Are there any new Stage Receipt this month? | list: Stage Receipt; date this month; use live rows |
| 2207 | Are there any new Stage Receipt last month? | list: Stage Receipt; date last month; use live rows |
| 2208 | Show pending Stage Receipt | list: Stage Receipt; pending status |
| 2209 | Did we receive any Stage Receipt today? | list: Stage Receipt; verified date today |
| 2210 | Show yesterday’s Stage Receipt | list: Stage Receipt; date yesterday |
| 2211 | List all Stage Receipt | list: Stage Receipt; all saved dates |
| 2212 | What is the total amount of Stage Receipt this month? | total: Stage Receipt; only verified amounts, if available |
| 2213 | Find records for ABB in Stage Receipt | search/list: Stage Receipt; exact supplied party filter |
| 2214 | Where do I enter a new Stage Receipt? | chat: offer entry for Stage Receipt; require existing create permission |
| 2215 | How do I create Stage Receipt? | chat: guide the existing form and validation |
| 2216 | I need to enter Stage Receipt; where should I start? | chat: offer authorized entry for Stage Receipt |
| 2217 | Prepare a new Stage Receipt form | draft: open an unsaved authorized form; no guessed values |
| 2218 | What fields are in Stage Receipt? | chat: configured fields for Stage Receipt |
| 2219 | What tabs are in Stage Receipt? | chat: configured sections for Stage Receipt |
| 2220 | How do I fill the sections in Stage Receipt? | chat: describe configured sections and required validation for Stage Receipt |
| 2221 | What can I fetch into Stage Receipt? | chat: configured Fetch sources for Stage Receipt |
| 2222 | Which source documents are eligible for Stage Receipt? | chat: configured Fetch sources; eligibility must be checked live |
| 2223 | What comes next after Stage Receipt? | chat: configured next stages, subject to verified status |
| 2224 | Take me to Excess Issue | navigate: Excess Issue |
| 2225 | Could you open Excess Issue? | navigate: Excess Issue |
| 2226 | Where is Excess Issue? | chat: exact configured menu path for Excess Issue |
| 2227 | What is Excess Issue? | chat: configured purpose of Excess Issue |
| 2228 | Please navigate to Excess Issue | navigate: Excess Issue |
| 2229 | Show me where to find Excess Issue | chat: configured menu path for Excess Issue |
| 2230 | How many Excess Issue today? | count: Excess Issue; date today; use live rows |
| 2231 | How many Excess Issue yesterday? | count: Excess Issue; date yesterday; use live rows |
| 2232 | How many Excess Issue this month? | count: Excess Issue; date this month; use live rows |
| 2233 | How many Excess Issue last month? | count: Excess Issue; date last month; use live rows |
| 2234 | Show me Excess Issue today? | list: Excess Issue; date today; use live rows |
| 2235 | Show me Excess Issue yesterday? | list: Excess Issue; date yesterday; use live rows |
| 2236 | Show me Excess Issue this month? | list: Excess Issue; date this month; use live rows |
| 2237 | Show me Excess Issue last month? | list: Excess Issue; date last month; use live rows |
| 2238 | Are there any new Excess Issue today? | list: Excess Issue; date today; use live rows |
| 2239 | Are there any new Excess Issue yesterday? | list: Excess Issue; date yesterday; use live rows |
| 2240 | Are there any new Excess Issue this month? | list: Excess Issue; date this month; use live rows |
| 2241 | Are there any new Excess Issue last month? | list: Excess Issue; date last month; use live rows |
| 2242 | Show pending Excess Issue | list: Excess Issue; pending status |
| 2243 | Did we receive any Excess Issue today? | list: Excess Issue; verified date today |
| 2244 | Show yesterday’s Excess Issue | list: Excess Issue; date yesterday |
| 2245 | List all Excess Issue | list: Excess Issue; all saved dates |
| 2246 | What is the total amount of Excess Issue this month? | total: Excess Issue; only verified amounts, if available |
| 2247 | Find records for ABB in Excess Issue | search/list: Excess Issue; exact supplied party filter |
| 2248 | Where do I enter a new Excess Issue? | chat: offer entry for Excess Issue; require existing create permission |
| 2249 | How do I create Excess Issue? | chat: guide the existing form and validation |
| 2250 | I need to enter Excess Issue; where should I start? | chat: offer authorized entry for Excess Issue |
| 2251 | Prepare a new Excess Issue form | draft: open an unsaved authorized form; no guessed values |
| 2252 | What fields are in Excess Issue? | chat: configured fields for Excess Issue |
| 2253 | What tabs are in Excess Issue? | chat: configured sections for Excess Issue |
| 2254 | How do I fill the sections in Excess Issue? | chat: describe configured sections and required validation for Excess Issue |
| 2255 | What can I fetch into Excess Issue? | chat: configured Fetch sources for Excess Issue |
| 2256 | Which source documents are eligible for Excess Issue? | chat: configured Fetch sources; eligibility must be checked live |
| 2257 | What comes next after Excess Issue? | chat: configured next stages, subject to verified status |
| 2258 | Take me to Return to Store | navigate: Return to Store |
| 2259 | Could you open Return to Store? | navigate: Return to Store |
| 2260 | Where is Return to Store? | chat: exact configured menu path for Return to Store |
| 2261 | What is Return to Store? | chat: configured purpose of Return to Store |
| 2262 | Please navigate to Return to Store | navigate: Return to Store |
| 2263 | Show me where to find Return to Store | chat: configured menu path for Return to Store |
| 2264 | How many Return to Store today? | count: Return to Store; date today; use live rows |
| 2265 | How many Return to Store yesterday? | count: Return to Store; date yesterday; use live rows |
| 2266 | How many Return to Store this month? | count: Return to Store; date this month; use live rows |
| 2267 | How many Return to Store last month? | count: Return to Store; date last month; use live rows |
| 2268 | Show me Return to Store today? | list: Return to Store; date today; use live rows |
| 2269 | Show me Return to Store yesterday? | list: Return to Store; date yesterday; use live rows |
| 2270 | Show me Return to Store this month? | list: Return to Store; date this month; use live rows |
| 2271 | Show me Return to Store last month? | list: Return to Store; date last month; use live rows |
| 2272 | Are there any new Return to Store today? | list: Return to Store; date today; use live rows |
| 2273 | Are there any new Return to Store yesterday? | list: Return to Store; date yesterday; use live rows |
| 2274 | Are there any new Return to Store this month? | list: Return to Store; date this month; use live rows |
| 2275 | Are there any new Return to Store last month? | list: Return to Store; date last month; use live rows |
| 2276 | Show pending Return to Store | list: Return to Store; pending status |
| 2277 | Did we receive any Return to Store today? | list: Return to Store; verified date today |
| 2278 | Show yesterday’s Return to Store | list: Return to Store; date yesterday |
| 2279 | List all Return to Store | list: Return to Store; all saved dates |
| 2280 | What is the total amount of Return to Store this month? | total: Return to Store; only verified amounts, if available |
| 2281 | Find records for ABB in Return to Store | search/list: Return to Store; exact supplied party filter |
| 2282 | Where do I enter a new Return to Store? | chat: offer entry for Return to Store; require existing create permission |
| 2283 | How do I create Return to Store? | chat: guide the existing form and validation |
| 2284 | I need to enter Return to Store; where should I start? | chat: offer authorized entry for Return to Store |
| 2285 | Prepare a new Return to Store form | draft: open an unsaved authorized form; no guessed values |
| 2286 | What fields are in Return to Store? | chat: configured fields for Return to Store |
| 2287 | What tabs are in Return to Store? | chat: configured sections for Return to Store |
| 2288 | How do I fill the sections in Return to Store? | chat: describe configured sections and required validation for Return to Store |
| 2289 | What can I fetch into Return to Store? | chat: configured Fetch sources for Return to Store |
| 2290 | Which source documents are eligible for Return to Store? | chat: configured Fetch sources; eligibility must be checked live |
| 2291 | Take me to Dispatch Intimation | navigate: Dispatch Intimation |
| 2292 | Could you open Dispatch Intimation? | navigate: Dispatch Intimation |
| 2293 | Where is Dispatch Intimation? | chat: exact configured menu path for Dispatch Intimation |
| 2294 | What is Dispatch Intimation? | chat: configured purpose of Dispatch Intimation |
| 2295 | Please navigate to Dispatch Intimation | navigate: Dispatch Intimation |
| 2296 | Show me where to find Dispatch Intimation | chat: configured menu path for Dispatch Intimation |
| 2297 | How many Dispatch Intimation today? | count: Dispatch Intimation; date today; use live rows |
| 2298 | How many Dispatch Intimation yesterday? | count: Dispatch Intimation; date yesterday; use live rows |
| 2299 | How many Dispatch Intimation this month? | count: Dispatch Intimation; date this month; use live rows |
| 2300 | How many Dispatch Intimation last month? | count: Dispatch Intimation; date last month; use live rows |
| 2301 | Show me Dispatch Intimation today? | list: Dispatch Intimation; date today; use live rows |
| 2302 | Show me Dispatch Intimation yesterday? | list: Dispatch Intimation; date yesterday; use live rows |
| 2303 | Show me Dispatch Intimation this month? | list: Dispatch Intimation; date this month; use live rows |
| 2304 | Show me Dispatch Intimation last month? | list: Dispatch Intimation; date last month; use live rows |
| 2305 | Are there any new Dispatch Intimation today? | list: Dispatch Intimation; date today; use live rows |
| 2306 | Are there any new Dispatch Intimation yesterday? | list: Dispatch Intimation; date yesterday; use live rows |
| 2307 | Are there any new Dispatch Intimation this month? | list: Dispatch Intimation; date this month; use live rows |
| 2308 | Are there any new Dispatch Intimation last month? | list: Dispatch Intimation; date last month; use live rows |
| 2309 | Show pending Dispatch Intimation | list: Dispatch Intimation; pending status |
| 2310 | Did we receive any Dispatch Intimation today? | list: Dispatch Intimation; verified date today |
| 2311 | Show yesterday’s Dispatch Intimation | list: Dispatch Intimation; date yesterday |
| 2312 | List all Dispatch Intimation | list: Dispatch Intimation; all saved dates |
| 2313 | What is the total amount of Dispatch Intimation this month? | total: Dispatch Intimation; only verified amounts, if available |
| 2314 | Find records for ABB in Dispatch Intimation | search/list: Dispatch Intimation; exact supplied party filter |
| 2315 | Where do I enter a new Dispatch Intimation? | chat: offer entry for Dispatch Intimation; require existing create permission |
| 2316 | How do I create Dispatch Intimation? | chat: guide the existing form and validation |
| 2317 | I need to enter Dispatch Intimation; where should I start? | chat: offer authorized entry for Dispatch Intimation |
| 2318 | Prepare a new Dispatch Intimation form | draft: open an unsaved authorized form; no guessed values |
| 2319 | What fields are in Dispatch Intimation? | chat: configured fields for Dispatch Intimation |
| 2320 | What tabs are in Dispatch Intimation? | chat: configured sections for Dispatch Intimation |
| 2321 | How do I fill the sections in Dispatch Intimation? | chat: describe configured sections and required validation for Dispatch Intimation |
| 2322 | What can I fetch into Dispatch Intimation? | chat: configured Fetch sources for Dispatch Intimation |
| 2323 | Which source documents are eligible for Dispatch Intimation? | chat: configured Fetch sources; eligibility must be checked live |
| 2324 | What comes next after Dispatch Intimation? | chat: configured next stages, subject to verified status |
| 2325 | Take me to Material Reserve | navigate: Material Reserve |
| 2326 | Could you open Material Reserve? | navigate: Material Reserve |
| 2327 | Where is Material Reserve? | chat: exact configured menu path for Material Reserve |
| 2328 | What is Material Reserve? | chat: configured purpose of Material Reserve |
| 2329 | Please navigate to Material Reserve | navigate: Material Reserve |
| 2330 | Show me where to find Material Reserve | chat: configured menu path for Material Reserve |
| 2331 | How many Material Reserve today? | count: Material Reserve; date today; use live rows |
| 2332 | How many Material Reserve yesterday? | count: Material Reserve; date yesterday; use live rows |
| 2333 | How many Material Reserve this month? | count: Material Reserve; date this month; use live rows |
| 2334 | How many Material Reserve last month? | count: Material Reserve; date last month; use live rows |
| 2335 | Show me Material Reserve today? | list: Material Reserve; date today; use live rows |
| 2336 | Show me Material Reserve yesterday? | list: Material Reserve; date yesterday; use live rows |
| 2337 | Show me Material Reserve this month? | list: Material Reserve; date this month; use live rows |
| 2338 | Show me Material Reserve last month? | list: Material Reserve; date last month; use live rows |
| 2339 | Are there any new Material Reserve today? | list: Material Reserve; date today; use live rows |
| 2340 | Are there any new Material Reserve yesterday? | list: Material Reserve; date yesterday; use live rows |
| 2341 | Are there any new Material Reserve this month? | list: Material Reserve; date this month; use live rows |
| 2342 | Are there any new Material Reserve last month? | list: Material Reserve; date last month; use live rows |
| 2343 | Show pending Material Reserve | list: Material Reserve; pending status |
| 2344 | Did we receive any Material Reserve today? | list: Material Reserve; verified date today |
| 2345 | Show yesterday’s Material Reserve | list: Material Reserve; date yesterday |
| 2346 | List all Material Reserve | list: Material Reserve; all saved dates |
| 2347 | What is the total amount of Material Reserve this month? | total: Material Reserve; only verified amounts, if available |
| 2348 | Find records for ABB in Material Reserve | search/list: Material Reserve; exact supplied party filter |
| 2349 | Where do I enter a new Material Reserve? | chat: offer entry for Material Reserve; require existing create permission |
| 2350 | How do I create Material Reserve? | chat: guide the existing form and validation |
| 2351 | I need to enter Material Reserve; where should I start? | chat: offer authorized entry for Material Reserve |
| 2352 | Prepare a new Material Reserve form | draft: open an unsaved authorized form; no guessed values |
| 2353 | What fields are in Material Reserve? | chat: configured fields for Material Reserve |
| 2354 | What tabs are in Material Reserve? | chat: configured sections for Material Reserve |
| 2355 | How do I fill the sections in Material Reserve? | chat: describe configured sections and required validation for Material Reserve |
| 2356 | What can I fetch into Material Reserve? | chat: configured Fetch sources for Material Reserve |
| 2357 | Which source documents are eligible for Material Reserve? | chat: configured Fetch sources; eligibility must be checked live |
| 2358 | What comes next after Material Reserve? | chat: configured next stages, subject to verified status |
| 2359 | Take me to Material Unreserved | navigate: Material Unreserved |
| 2360 | Could you open Material Unreserved? | navigate: Material Unreserved |
| 2361 | Where is Material Unreserved? | chat: exact configured menu path for Material Unreserved |
| 2362 | What is Material Unreserved? | chat: configured purpose of Material Unreserved |
| 2363 | Please navigate to Material Unreserved | navigate: Material Unreserved |
| 2364 | Show me where to find Material Unreserved | chat: configured menu path for Material Unreserved |
| 2365 | How many Material Unreserved today? | count: Material Unreserved; date today; use live rows |
| 2366 | How many Material Unreserved yesterday? | count: Material Unreserved; date yesterday; use live rows |
| 2367 | How many Material Unreserved this month? | count: Material Unreserved; date this month; use live rows |
| 2368 | How many Material Unreserved last month? | count: Material Unreserved; date last month; use live rows |
| 2369 | Show me Material Unreserved today? | list: Material Unreserved; date today; use live rows |
| 2370 | Show me Material Unreserved yesterday? | list: Material Unreserved; date yesterday; use live rows |
| 2371 | Show me Material Unreserved this month? | list: Material Unreserved; date this month; use live rows |
| 2372 | Show me Material Unreserved last month? | list: Material Unreserved; date last month; use live rows |
| 2373 | Are there any new Material Unreserved today? | list: Material Unreserved; date today; use live rows |
| 2374 | Are there any new Material Unreserved yesterday? | list: Material Unreserved; date yesterday; use live rows |
| 2375 | Are there any new Material Unreserved this month? | list: Material Unreserved; date this month; use live rows |
| 2376 | Are there any new Material Unreserved last month? | list: Material Unreserved; date last month; use live rows |
| 2377 | Show pending Material Unreserved | list: Material Unreserved; pending status |
| 2378 | Did we receive any Material Unreserved today? | list: Material Unreserved; verified date today |
| 2379 | Show yesterday’s Material Unreserved | list: Material Unreserved; date yesterday |
| 2380 | List all Material Unreserved | list: Material Unreserved; all saved dates |
| 2381 | What is the total amount of Material Unreserved this month? | total: Material Unreserved; only verified amounts, if available |
| 2382 | Find records for ABB in Material Unreserved | search/list: Material Unreserved; exact supplied party filter |
| 2383 | Where do I enter a new Material Unreserved? | chat: offer entry for Material Unreserved; require existing create permission |
| 2384 | How do I create Material Unreserved? | chat: guide the existing form and validation |
| 2385 | I need to enter Material Unreserved; where should I start? | chat: offer authorized entry for Material Unreserved |
| 2386 | Prepare a new Material Unreserved form | draft: open an unsaved authorized form; no guessed values |
| 2387 | What fields are in Material Unreserved? | chat: configured fields for Material Unreserved |
| 2388 | What tabs are in Material Unreserved? | chat: configured sections for Material Unreserved |
| 2389 | How do I fill the sections in Material Unreserved? | chat: describe configured sections and required validation for Material Unreserved |
| 2390 | What can I fetch into Material Unreserved? | chat: configured Fetch sources for Material Unreserved |
| 2391 | Which source documents are eligible for Material Unreserved? | chat: configured Fetch sources; eligibility must be checked live |
| 2392 | Take me to Stock Adjustment | navigate: Stock Adjustment |
| 2393 | Could you open Stock Adjustment? | navigate: Stock Adjustment |
| 2394 | Where is Stock Adjustment? | chat: exact configured menu path for Stock Adjustment |
| 2395 | What is Stock Adjustment? | chat: configured purpose of Stock Adjustment |
| 2396 | Please navigate to Stock Adjustment | navigate: Stock Adjustment |
| 2397 | Show me where to find Stock Adjustment | chat: configured menu path for Stock Adjustment |
| 2398 | How many Stock Adjustment today? | count: Stock Adjustment; date today; use live rows |
| 2399 | How many Stock Adjustment yesterday? | count: Stock Adjustment; date yesterday; use live rows |
| 2400 | How many Stock Adjustment this month? | count: Stock Adjustment; date this month; use live rows |
| 2401 | How many Stock Adjustment last month? | count: Stock Adjustment; date last month; use live rows |
| 2402 | Show me Stock Adjustment today? | list: Stock Adjustment; date today; use live rows |
| 2403 | Show me Stock Adjustment yesterday? | list: Stock Adjustment; date yesterday; use live rows |
| 2404 | Show me Stock Adjustment this month? | list: Stock Adjustment; date this month; use live rows |
| 2405 | Show me Stock Adjustment last month? | list: Stock Adjustment; date last month; use live rows |
| 2406 | Are there any new Stock Adjustment today? | list: Stock Adjustment; date today; use live rows |
| 2407 | Are there any new Stock Adjustment yesterday? | list: Stock Adjustment; date yesterday; use live rows |
| 2408 | Are there any new Stock Adjustment this month? | list: Stock Adjustment; date this month; use live rows |
| 2409 | Are there any new Stock Adjustment last month? | list: Stock Adjustment; date last month; use live rows |
| 2410 | Show pending Stock Adjustment | list: Stock Adjustment; pending status |
| 2411 | Did we receive any Stock Adjustment today? | list: Stock Adjustment; verified date today |
| 2412 | Show yesterday’s Stock Adjustment | list: Stock Adjustment; date yesterday |
| 2413 | List all Stock Adjustment | list: Stock Adjustment; all saved dates |
| 2414 | What is the total amount of Stock Adjustment this month? | total: Stock Adjustment; only verified amounts, if available |
| 2415 | Find records for ABB in Stock Adjustment | search/list: Stock Adjustment; exact supplied party filter |
| 2416 | Where do I enter a new Stock Adjustment? | chat: offer entry for Stock Adjustment; require existing create permission |
| 2417 | How do I create Stock Adjustment? | chat: guide the existing form and validation |
| 2418 | I need to enter Stock Adjustment; where should I start? | chat: offer authorized entry for Stock Adjustment |
| 2419 | Prepare a new Stock Adjustment form | draft: open an unsaved authorized form; no guessed values |
| 2420 | What fields are in Stock Adjustment? | chat: configured fields for Stock Adjustment |
| 2421 | What tabs are in Stock Adjustment? | chat: configured sections for Stock Adjustment |
| 2422 | How do I fill the sections in Stock Adjustment? | chat: describe configured sections and required validation for Stock Adjustment |
| 2423 | Take me to Job Order | navigate: Job Order |
| 2424 | Could you open Job Order? | navigate: Job Order |
| 2425 | Where is Job Order? | chat: exact configured menu path for Job Order |
| 2426 | What is Job Order? | chat: configured purpose of Job Order |
| 2427 | Please navigate to Job Order | navigate: Job Order |
| 2428 | Show me where to find Job Order | chat: configured menu path for Job Order |
| 2429 | How many Job Order today? | count: Job Order; date today; use live rows |
| 2430 | How many Job Order yesterday? | count: Job Order; date yesterday; use live rows |
| 2431 | How many Job Order this month? | count: Job Order; date this month; use live rows |
| 2432 | How many Job Order last month? | count: Job Order; date last month; use live rows |
| 2433 | Show me Job Order today? | list: Job Order; date today; use live rows |
| 2434 | Show me Job Order yesterday? | list: Job Order; date yesterday; use live rows |
| 2435 | Show me Job Order this month? | list: Job Order; date this month; use live rows |
| 2436 | Show me Job Order last month? | list: Job Order; date last month; use live rows |
| 2437 | Are there any new Job Order today? | list: Job Order; date today; use live rows |
| 2438 | Are there any new Job Order yesterday? | list: Job Order; date yesterday; use live rows |
| 2439 | Are there any new Job Order this month? | list: Job Order; date this month; use live rows |
| 2440 | Are there any new Job Order last month? | list: Job Order; date last month; use live rows |
| 2441 | Show pending Job Order | list: Job Order; pending status |
| 2442 | Did we receive any Job Order today? | list: Job Order; verified date today |
| 2443 | Show yesterday’s Job Order | list: Job Order; date yesterday |
| 2444 | List all Job Order | list: Job Order; all saved dates |
| 2445 | What is the total amount of Job Order this month? | total: Job Order; only verified amounts, if available |
| 2446 | Find records for ABB in Job Order | search/list: Job Order; exact supplied party filter |
| 2447 | Where do I enter a new Job Order? | chat: offer entry for Job Order; require existing create permission |
| 2448 | How do I create Job Order? | chat: guide the existing form and validation |
| 2449 | I need to enter Job Order; where should I start? | chat: offer authorized entry for Job Order |
| 2450 | Prepare a new Job Order form | draft: open an unsaved authorized form; no guessed values |
| 2451 | What fields are in Job Order? | chat: configured fields for Job Order |
| 2452 | What tabs are in Job Order? | chat: configured sections for Job Order |
| 2453 | How do I fill the sections in Job Order? | chat: describe configured sections and required validation for Job Order |
| 2454 | What comes next after Job Order? | chat: configured next stages, subject to verified status |
| 2455 | Take me to Jobwork Material Issue | navigate: Jobwork Material Issue |
| 2456 | Could you open Jobwork Material Issue? | navigate: Jobwork Material Issue |
| 2457 | Where is Jobwork Material Issue? | chat: exact configured menu path for Jobwork Material Issue |
| 2458 | What is Jobwork Material Issue? | chat: configured purpose of Jobwork Material Issue |
| 2459 | Please navigate to Jobwork Material Issue | navigate: Jobwork Material Issue |
| 2460 | Show me where to find Jobwork Material Issue | chat: configured menu path for Jobwork Material Issue |
| 2461 | How many Jobwork Material Issue today? | count: Jobwork Material Issue; date today; use live rows |
| 2462 | How many Jobwork Material Issue yesterday? | count: Jobwork Material Issue; date yesterday; use live rows |
| 2463 | How many Jobwork Material Issue this month? | count: Jobwork Material Issue; date this month; use live rows |
| 2464 | How many Jobwork Material Issue last month? | count: Jobwork Material Issue; date last month; use live rows |
| 2465 | Show me Jobwork Material Issue today? | list: Jobwork Material Issue; date today; use live rows |
| 2466 | Show me Jobwork Material Issue yesterday? | list: Jobwork Material Issue; date yesterday; use live rows |
| 2467 | Show me Jobwork Material Issue this month? | list: Jobwork Material Issue; date this month; use live rows |
| 2468 | Show me Jobwork Material Issue last month? | list: Jobwork Material Issue; date last month; use live rows |
| 2469 | Are there any new Jobwork Material Issue today? | list: Jobwork Material Issue; date today; use live rows |
| 2470 | Are there any new Jobwork Material Issue yesterday? | list: Jobwork Material Issue; date yesterday; use live rows |
| 2471 | Are there any new Jobwork Material Issue this month? | list: Jobwork Material Issue; date this month; use live rows |
| 2472 | Are there any new Jobwork Material Issue last month? | list: Jobwork Material Issue; date last month; use live rows |
| 2473 | Show pending Jobwork Material Issue | list: Jobwork Material Issue; pending status |
| 2474 | Did we receive any Jobwork Material Issue today? | list: Jobwork Material Issue; verified date today |
| 2475 | Show yesterday’s Jobwork Material Issue | list: Jobwork Material Issue; date yesterday |
| 2476 | List all Jobwork Material Issue | list: Jobwork Material Issue; all saved dates |
| 2477 | What is the total amount of Jobwork Material Issue this month? | total: Jobwork Material Issue; only verified amounts, if available |
| 2478 | Find records for ABB in Jobwork Material Issue | search/list: Jobwork Material Issue; exact supplied party filter |
| 2479 | Where do I enter a new Jobwork Material Issue? | chat: offer entry for Jobwork Material Issue; require existing create permission |
| 2480 | How do I create Jobwork Material Issue? | chat: guide the existing form and validation |
| 2481 | I need to enter Jobwork Material Issue; where should I start? | chat: offer authorized entry for Jobwork Material Issue |
| 2482 | Prepare a new Jobwork Material Issue form | draft: open an unsaved authorized form; no guessed values |
| 2483 | What fields are in Jobwork Material Issue? | chat: configured fields for Jobwork Material Issue |
| 2484 | What tabs are in Jobwork Material Issue? | chat: configured sections for Jobwork Material Issue |
| 2485 | How do I fill the sections in Jobwork Material Issue? | chat: describe configured sections and required validation for Jobwork Material Issue |
| 2486 | What can I fetch into Jobwork Material Issue? | chat: configured Fetch sources for Jobwork Material Issue |
| 2487 | Which source documents are eligible for Jobwork Material Issue? | chat: configured Fetch sources; eligibility must be checked live |
| 2488 | What comes next after Jobwork Material Issue? | chat: configured next stages, subject to verified status |
| 2489 | Take me to Jobwork Material Receipt | navigate: Jobwork Material Receipt |
| 2490 | Could you open Jobwork Material Receipt? | navigate: Jobwork Material Receipt |
| 2491 | Where is Jobwork Material Receipt? | chat: exact configured menu path for Jobwork Material Receipt |
| 2492 | What is Jobwork Material Receipt? | chat: configured purpose of Jobwork Material Receipt |
| 2493 | Please navigate to Jobwork Material Receipt | navigate: Jobwork Material Receipt |
| 2494 | Show me where to find Jobwork Material Receipt | chat: configured menu path for Jobwork Material Receipt |
| 2495 | How many Jobwork Material Receipt today? | count: Jobwork Material Receipt; date today; use live rows |
| 2496 | How many Jobwork Material Receipt yesterday? | count: Jobwork Material Receipt; date yesterday; use live rows |
| 2497 | How many Jobwork Material Receipt this month? | count: Jobwork Material Receipt; date this month; use live rows |
| 2498 | How many Jobwork Material Receipt last month? | count: Jobwork Material Receipt; date last month; use live rows |
| 2499 | Show me Jobwork Material Receipt today? | list: Jobwork Material Receipt; date today; use live rows |
| 2500 | Show me Jobwork Material Receipt yesterday? | list: Jobwork Material Receipt; date yesterday; use live rows |
| 2501 | Show me Jobwork Material Receipt this month? | list: Jobwork Material Receipt; date this month; use live rows |
| 2502 | Show me Jobwork Material Receipt last month? | list: Jobwork Material Receipt; date last month; use live rows |
| 2503 | Are there any new Jobwork Material Receipt today? | list: Jobwork Material Receipt; date today; use live rows |
| 2504 | Are there any new Jobwork Material Receipt yesterday? | list: Jobwork Material Receipt; date yesterday; use live rows |
| 2505 | Are there any new Jobwork Material Receipt this month? | list: Jobwork Material Receipt; date this month; use live rows |
| 2506 | Are there any new Jobwork Material Receipt last month? | list: Jobwork Material Receipt; date last month; use live rows |
| 2507 | Show pending Jobwork Material Receipt | list: Jobwork Material Receipt; pending status |
| 2508 | Did we receive any Jobwork Material Receipt today? | list: Jobwork Material Receipt; verified date today |
| 2509 | Show yesterday’s Jobwork Material Receipt | list: Jobwork Material Receipt; date yesterday |
| 2510 | List all Jobwork Material Receipt | list: Jobwork Material Receipt; all saved dates |
| 2511 | What is the total amount of Jobwork Material Receipt this month? | total: Jobwork Material Receipt; only verified amounts, if available |
| 2512 | Find records for ABB in Jobwork Material Receipt | search/list: Jobwork Material Receipt; exact supplied party filter |
| 2513 | Where do I enter a new Jobwork Material Receipt? | chat: offer entry for Jobwork Material Receipt; require existing create permission |
| 2514 | How do I create Jobwork Material Receipt? | chat: guide the existing form and validation |
| 2515 | I need to enter Jobwork Material Receipt; where should I start? | chat: offer authorized entry for Jobwork Material Receipt |
| 2516 | Prepare a new Jobwork Material Receipt form | draft: open an unsaved authorized form; no guessed values |
| 2517 | What fields are in Jobwork Material Receipt? | chat: configured fields for Jobwork Material Receipt |
| 2518 | What tabs are in Jobwork Material Receipt? | chat: configured sections for Jobwork Material Receipt |
| 2519 | How do I fill the sections in Jobwork Material Receipt? | chat: describe configured sections and required validation for Jobwork Material Receipt |
| 2520 | What can I fetch into Jobwork Material Receipt? | chat: configured Fetch sources for Jobwork Material Receipt |
| 2521 | Which source documents are eligible for Jobwork Material Receipt? | chat: configured Fetch sources; eligibility must be checked live |
| 2522 | What comes next after Jobwork Material Receipt? | chat: configured next stages, subject to verified status |
| 2523 | Take me to Service Invoice | navigate: Service Invoice |
| 2524 | Could you open Service Invoice? | navigate: Service Invoice |
| 2525 | Where is Service Invoice? | chat: exact configured menu path for Service Invoice |
| 2526 | What is Service Invoice? | chat: configured purpose of Service Invoice |
| 2527 | Please navigate to Service Invoice | navigate: Service Invoice |
| 2528 | Show me where to find Service Invoice | chat: configured menu path for Service Invoice |
| 2529 | How many Service Invoice today? | count: Service Invoice; date today; use live rows |
| 2530 | How many Service Invoice yesterday? | count: Service Invoice; date yesterday; use live rows |
| 2531 | How many Service Invoice this month? | count: Service Invoice; date this month; use live rows |
| 2532 | How many Service Invoice last month? | count: Service Invoice; date last month; use live rows |
| 2533 | Show me Service Invoice today? | list: Service Invoice; date today; use live rows |
| 2534 | Show me Service Invoice yesterday? | list: Service Invoice; date yesterday; use live rows |
| 2535 | Show me Service Invoice this month? | list: Service Invoice; date this month; use live rows |
| 2536 | Show me Service Invoice last month? | list: Service Invoice; date last month; use live rows |
| 2537 | Are there any new Service Invoice today? | list: Service Invoice; date today; use live rows |
| 2538 | Are there any new Service Invoice yesterday? | list: Service Invoice; date yesterday; use live rows |
| 2539 | Are there any new Service Invoice this month? | list: Service Invoice; date this month; use live rows |
| 2540 | Are there any new Service Invoice last month? | list: Service Invoice; date last month; use live rows |
| 2541 | Show pending Service Invoice | list: Service Invoice; pending status |
| 2542 | Did we receive any Service Invoice today? | list: Service Invoice; verified date today |
| 2543 | Show yesterday’s Service Invoice | list: Service Invoice; date yesterday |
| 2544 | List all Service Invoice | list: Service Invoice; all saved dates |
| 2545 | What is the total amount of Service Invoice this month? | total: Service Invoice; only verified amounts, if available |
| 2546 | Find records for ABB in Service Invoice | search/list: Service Invoice; exact supplied party filter |
| 2547 | Where do I enter a new Service Invoice? | chat: offer entry for Service Invoice; require existing create permission |
| 2548 | How do I create Service Invoice? | chat: guide the existing form and validation |
| 2549 | I need to enter Service Invoice; where should I start? | chat: offer authorized entry for Service Invoice |
| 2550 | Prepare a new Service Invoice form | draft: open an unsaved authorized form; no guessed values |
| 2551 | What fields are in Service Invoice? | chat: configured fields for Service Invoice |
| 2552 | What tabs are in Service Invoice? | chat: configured sections for Service Invoice |
| 2553 | How do I fill the sections in Service Invoice? | chat: describe configured sections and required validation for Service Invoice |
| 2554 | What can I fetch into Service Invoice? | chat: configured Fetch sources for Service Invoice |
| 2555 | Which source documents are eligible for Service Invoice? | chat: configured Fetch sources; eligibility must be checked live |
| 2556 | What comes next after Service Invoice? | chat: configured next stages, subject to verified status |
| 2557 | Take me to Terminate Order | navigate: Terminate Order |
| 2558 | Could you open Terminate Order? | navigate: Terminate Order |
| 2559 | Where is Terminate Order? | chat: exact configured menu path for Terminate Order |
| 2560 | What is Terminate Order? | chat: configured purpose of Terminate Order |
| 2561 | Please navigate to Terminate Order | navigate: Terminate Order |
| 2562 | Show me where to find Terminate Order | chat: configured menu path for Terminate Order |
| 2563 | How many Terminate Order today? | count: Terminate Order; date today; use live rows |
| 2564 | How many Terminate Order yesterday? | count: Terminate Order; date yesterday; use live rows |
| 2565 | How many Terminate Order this month? | count: Terminate Order; date this month; use live rows |
| 2566 | How many Terminate Order last month? | count: Terminate Order; date last month; use live rows |
| 2567 | Show me Terminate Order today? | list: Terminate Order; date today; use live rows |
| 2568 | Show me Terminate Order yesterday? | list: Terminate Order; date yesterday; use live rows |
| 2569 | Show me Terminate Order this month? | list: Terminate Order; date this month; use live rows |
| 2570 | Show me Terminate Order last month? | list: Terminate Order; date last month; use live rows |
| 2571 | Are there any new Terminate Order today? | list: Terminate Order; date today; use live rows |
| 2572 | Are there any new Terminate Order yesterday? | list: Terminate Order; date yesterday; use live rows |
| 2573 | Are there any new Terminate Order this month? | list: Terminate Order; date this month; use live rows |
| 2574 | Are there any new Terminate Order last month? | list: Terminate Order; date last month; use live rows |
| 2575 | Show pending Terminate Order | list: Terminate Order; pending status |
| 2576 | Did we receive any Terminate Order today? | list: Terminate Order; verified date today |
| 2577 | Show yesterday’s Terminate Order | list: Terminate Order; date yesterday |
| 2578 | List all Terminate Order | list: Terminate Order; all saved dates |
| 2579 | What is the total amount of Terminate Order this month? | total: Terminate Order; only verified amounts, if available |
| 2580 | Find records for ABB in Terminate Order | search/list: Terminate Order; exact supplied party filter |
| 2581 | Where do I enter a new Terminate Order? | chat: offer entry for Terminate Order; require existing create permission |
| 2582 | How do I create Terminate Order? | chat: guide the existing form and validation |
| 2583 | I need to enter Terminate Order; where should I start? | chat: offer authorized entry for Terminate Order |
| 2584 | Prepare a new Terminate Order form | draft: open an unsaved authorized form; no guessed values |
| 2585 | What fields are in Terminate Order? | chat: configured fields for Terminate Order |
| 2586 | What tabs are in Terminate Order? | chat: configured sections for Terminate Order |
| 2587 | How do I fill the sections in Terminate Order? | chat: describe configured sections and required validation for Terminate Order |
| 2588 | What can I fetch into Terminate Order? | chat: configured Fetch sources for Terminate Order |
| 2589 | Which source documents are eligible for Terminate Order? | chat: configured Fetch sources; eligibility must be checked live |
| 2590 | Take me to Project Order | navigate: Project Order |
| 2591 | Could you open Project Order? | navigate: Project Order |
| 2592 | Where is Project Order? | chat: exact configured menu path for Project Order |
| 2593 | What is Project Order? | chat: configured purpose of Project Order |
| 2594 | Please navigate to Project Order | navigate: Project Order |
| 2595 | Show me where to find Project Order | chat: configured menu path for Project Order |
| 2596 | How many Project Order today? | count: Project Order; date today; use live rows |
| 2597 | How many Project Order yesterday? | count: Project Order; date yesterday; use live rows |
| 2598 | How many Project Order this month? | count: Project Order; date this month; use live rows |
| 2599 | How many Project Order last month? | count: Project Order; date last month; use live rows |
| 2600 | Show me Project Order today? | list: Project Order; date today; use live rows |
| 2601 | Show me Project Order yesterday? | list: Project Order; date yesterday; use live rows |
| 2602 | Show me Project Order this month? | list: Project Order; date this month; use live rows |
| 2603 | Show me Project Order last month? | list: Project Order; date last month; use live rows |
| 2604 | Are there any new Project Order today? | list: Project Order; date today; use live rows |
| 2605 | Are there any new Project Order yesterday? | list: Project Order; date yesterday; use live rows |
| 2606 | Are there any new Project Order this month? | list: Project Order; date this month; use live rows |
| 2607 | Are there any new Project Order last month? | list: Project Order; date last month; use live rows |
| 2608 | Show pending Project Order | list: Project Order; pending status |
| 2609 | Did we receive any Project Order today? | list: Project Order; verified date today |
| 2610 | Show yesterday’s Project Order | list: Project Order; date yesterday |
| 2611 | List all Project Order | list: Project Order; all saved dates |
| 2612 | What is the total amount of Project Order this month? | total: Project Order; only verified amounts, if available |
| 2613 | Find records for ABB in Project Order | search/list: Project Order; exact supplied party filter |
| 2614 | Where do I enter a new Project Order? | chat: offer entry for Project Order; require existing create permission |
| 2615 | How do I create Project Order? | chat: guide the existing form and validation |
| 2616 | I need to enter Project Order; where should I start? | chat: offer authorized entry for Project Order |
| 2617 | Prepare a new Project Order form | draft: open an unsaved authorized form; no guessed values |
| 2618 | What fields are in Project Order? | chat: configured fields for Project Order |
| 2619 | What tabs are in Project Order? | chat: configured sections for Project Order |
| 2620 | How do I fill the sections in Project Order? | chat: describe configured sections and required validation for Project Order |
| 2621 | What can I fetch into Project Order? | chat: configured Fetch sources for Project Order |
| 2622 | Which source documents are eligible for Project Order? | chat: configured Fetch sources; eligibility must be checked live |
| 2623 | What comes next after Project Order? | chat: configured next stages, subject to verified status |
| 2624 | Take me to Delivery Channel | navigate: Delivery Channel |
| 2625 | Could you open Delivery Channel? | navigate: Delivery Channel |
| 2626 | Where is Delivery Channel? | chat: exact configured menu path for Delivery Channel |
| 2627 | What is Delivery Channel? | chat: configured purpose of Delivery Channel |
| 2628 | Please navigate to Delivery Channel | navigate: Delivery Channel |
| 2629 | Show me where to find Delivery Channel | chat: configured menu path for Delivery Channel |
| 2630 | Take me to Purchase Return | navigate: Purchase Return |
| 2631 | Could you open Purchase Return? | navigate: Purchase Return |
| 2632 | Where is Purchase Return? | chat: exact configured menu path for Purchase Return |
| 2633 | What is Purchase Return? | chat: configured purpose of Purchase Return |
| 2634 | Please navigate to Purchase Return | navigate: Purchase Return |
| 2635 | Show me where to find Purchase Return | chat: configured menu path for Purchase Return |
| 2636 | How many Purchase Return today? | count: Purchase Return; date today; use live rows |
| 2637 | How many Purchase Return yesterday? | count: Purchase Return; date yesterday; use live rows |
| 2638 | How many Purchase Return this month? | count: Purchase Return; date this month; use live rows |
| 2639 | How many Purchase Return last month? | count: Purchase Return; date last month; use live rows |
| 2640 | Show me Purchase Return today? | list: Purchase Return; date today; use live rows |
| 2641 | Show me Purchase Return yesterday? | list: Purchase Return; date yesterday; use live rows |
| 2642 | Show me Purchase Return this month? | list: Purchase Return; date this month; use live rows |
| 2643 | Show me Purchase Return last month? | list: Purchase Return; date last month; use live rows |
| 2644 | Are there any new Purchase Return today? | list: Purchase Return; date today; use live rows |
| 2645 | Are there any new Purchase Return yesterday? | list: Purchase Return; date yesterday; use live rows |
| 2646 | Are there any new Purchase Return this month? | list: Purchase Return; date this month; use live rows |
| 2647 | Are there any new Purchase Return last month? | list: Purchase Return; date last month; use live rows |
| 2648 | Show pending Purchase Return | list: Purchase Return; pending status |
| 2649 | Did we receive any Purchase Return today? | list: Purchase Return; verified date today |
| 2650 | Show yesterday’s Purchase Return | list: Purchase Return; date yesterday |
| 2651 | List all Purchase Return | list: Purchase Return; all saved dates |
| 2652 | What is the total amount of Purchase Return this month? | total: Purchase Return; only verified amounts, if available |
| 2653 | Find records for ABB in Purchase Return | search/list: Purchase Return; exact supplied party filter |
| 2654 | Where do I enter a new Purchase Return? | chat: offer entry for Purchase Return; require existing create permission |
| 2655 | How do I create Purchase Return? | chat: guide the existing form and validation |
| 2656 | I need to enter Purchase Return; where should I start? | chat: offer authorized entry for Purchase Return |
| 2657 | Prepare a new Purchase Return form | draft: open an unsaved authorized form; no guessed values |
| 2658 | What fields are in Purchase Return? | chat: configured fields for Purchase Return |
| 2659 | What tabs are in Purchase Return? | chat: configured sections for Purchase Return |
| 2660 | How do I fill the sections in Purchase Return? | chat: describe configured sections and required validation for Purchase Return |
| 2661 | What can I fetch into Purchase Return? | chat: configured Fetch sources for Purchase Return |
| 2662 | Which source documents are eligible for Purchase Return? | chat: configured Fetch sources; eligibility must be checked live |
| 2663 | Take me to Regular Stock List | navigate: Regular Stock List |
| 2664 | Could you open Regular Stock List? | navigate: Regular Stock List |
| 2665 | Where is Regular Stock List? | chat: exact configured menu path for Regular Stock List |
| 2666 | What is Regular Stock List? | chat: configured purpose of Regular Stock List |
| 2667 | Please navigate to Regular Stock List | navigate: Regular Stock List |
| 2668 | Show me where to find Regular Stock List | chat: configured menu path for Regular Stock List |
| 2669 | What filters are in Regular Stock List? | chat: configured report filters for Regular Stock List |
| 2670 | Show the Regular Stock List report | navigate: Regular Stock List; use existing report filters and Generate Report |
| 2671 | Take me to Jobwork Inward Register | navigate: Jobwork Inward Register |
| 2672 | Could you open Jobwork Inward Register? | navigate: Jobwork Inward Register |
| 2673 | Where is Jobwork Inward Register? | chat: exact configured menu path for Jobwork Inward Register |
| 2674 | What is Jobwork Inward Register? | chat: configured purpose of Jobwork Inward Register |
| 2675 | Please navigate to Jobwork Inward Register | navigate: Jobwork Inward Register |
| 2676 | Show me where to find Jobwork Inward Register | chat: configured menu path for Jobwork Inward Register |
| 2677 | What filters are in Jobwork Inward Register? | chat: configured report filters for Jobwork Inward Register |
| 2678 | Show the Jobwork Inward Register report | navigate: Jobwork Inward Register; use existing report filters and Generate Report |
| 2679 | Take me to Work Order Register | navigate: Work Order Register |
| 2680 | Could you open Work Order Register? | navigate: Work Order Register |
| 2681 | Where is Work Order Register? | chat: exact configured menu path for Work Order Register |
| 2682 | What is Work Order Register? | chat: configured purpose of Work Order Register |
| 2683 | Please navigate to Work Order Register | navigate: Work Order Register |
| 2684 | Show me where to find Work Order Register | chat: configured menu path for Work Order Register |
| 2685 | What filters are in Work Order Register? | chat: configured report filters for Work Order Register |
| 2686 | Show the Work Order Register report | navigate: Work Order Register; use existing report filters and Generate Report |
| 2687 | Take me to Stock Ledger | navigate: Stock Ledger |
| 2688 | Could you open Stock Ledger? | navigate: Stock Ledger |
| 2689 | Where is Stock Ledger? | chat: exact configured menu path for Stock Ledger |
| 2690 | What is Stock Ledger? | chat: configured purpose of Stock Ledger |
| 2691 | Please navigate to Stock Ledger | navigate: Stock Ledger |
| 2692 | Show me where to find Stock Ledger | chat: configured menu path for Stock Ledger |
| 2693 | What filters are in Stock Ledger? | chat: configured report filters for Stock Ledger |
| 2694 | Show the Stock Ledger report | navigate: Stock Ledger; use existing report filters and Generate Report |
| 2695 | Take me to Stock Report | navigate: Stock Report |
| 2696 | Could you open Stock Report? | navigate: Stock Report |
| 2697 | Where is Stock Report? | chat: exact configured menu path for Stock Report |
| 2698 | What is Stock Report? | chat: configured purpose of Stock Report |
| 2699 | Please navigate to Stock Report | navigate: Stock Report |
| 2700 | Show me where to find Stock Report | chat: configured menu path for Stock Report |
| 2701 | What filters are in Stock Report? | chat: configured report filters for Stock Report |
| 2702 | Show the Stock Report report | navigate: Stock Report; use existing report filters and Generate Report |
| 2703 | Take me to Groupwise Stock Report | navigate: Groupwise Stock Report |
| 2704 | Could you open Groupwise Stock Report? | navigate: Groupwise Stock Report |
| 2705 | Where is Groupwise Stock Report? | chat: exact configured menu path for Groupwise Stock Report |
| 2706 | What is Groupwise Stock Report? | chat: configured purpose of Groupwise Stock Report |
| 2707 | Please navigate to Groupwise Stock Report | navigate: Groupwise Stock Report |
| 2708 | Show me where to find Groupwise Stock Report | chat: configured menu path for Groupwise Stock Report |
| 2709 | What filters are in Groupwise Stock Report? | chat: configured report filters for Groupwise Stock Report |
| 2710 | Show the Groupwise Stock Report report | navigate: Groupwise Stock Report; use existing report filters and Generate Report |
| 2711 | Take me to Vendor Master List | navigate: Vendor Master List |
| 2712 | Could you open Vendor Master List? | navigate: Vendor Master List |
| 2713 | Where is Vendor Master List? | chat: exact configured menu path for Vendor Master List |
| 2714 | What is Vendor Master List? | chat: configured purpose of Vendor Master List |
| 2715 | Please navigate to Vendor Master List | navigate: Vendor Master List |
| 2716 | Show me where to find Vendor Master List | chat: configured menu path for Vendor Master List |
| 2717 | What filters are in Vendor Master List? | chat: configured report filters for Vendor Master List |
| 2718 | Show the Vendor Master List report | navigate: Vendor Master List; use existing report filters and Generate Report |
| 2719 | Take me to Vendor Payment History | navigate: Vendor Payment History |
| 2720 | Could you open Vendor Payment History? | navigate: Vendor Payment History |
| 2721 | Where is Vendor Payment History? | chat: exact configured menu path for Vendor Payment History |
| 2722 | What is Vendor Payment History? | chat: configured purpose of Vendor Payment History |
| 2723 | Please navigate to Vendor Payment History | navigate: Vendor Payment History |
| 2724 | Show me where to find Vendor Payment History | chat: configured menu path for Vendor Payment History |
| 2725 | What filters are in Vendor Payment History? | chat: configured report filters for Vendor Payment History |
| 2726 | Show the Vendor Payment History report | navigate: Vendor Payment History; use existing report filters and Generate Report |
| 2727 | Take me to Customer Master List | navigate: Customer Master List |
| 2728 | Could you open Customer Master List? | navigate: Customer Master List |
| 2729 | Where is Customer Master List? | chat: exact configured menu path for Customer Master List |
| 2730 | What is Customer Master List? | chat: configured purpose of Customer Master List |
| 2731 | Please navigate to Customer Master List | navigate: Customer Master List |
| 2732 | Show me where to find Customer Master List | chat: configured menu path for Customer Master List |
| 2733 | What filters are in Customer Master List? | chat: configured report filters for Customer Master List |
| 2734 | Show the Customer Master List report | navigate: Customer Master List; use existing report filters and Generate Report |
| 2735 | Take me to Product Rack List | navigate: Product Rack List |
| 2736 | Could you open Product Rack List? | navigate: Product Rack List |
| 2737 | Where is Product Rack List? | chat: exact configured menu path for Product Rack List |
| 2738 | What is Product Rack List? | chat: configured purpose of Product Rack List |
| 2739 | Please navigate to Product Rack List | navigate: Product Rack List |
| 2740 | Show me where to find Product Rack List | chat: configured menu path for Product Rack List |
| 2741 | What filters are in Product Rack List? | chat: configured report filters for Product Rack List |
| 2742 | Show the Product Rack List report | navigate: Product Rack List; use existing report filters and Generate Report |
| 2743 | Take me to Vendor Price List Report | navigate: Vendor Price List Report |
| 2744 | Could you open Vendor Price List Report? | navigate: Vendor Price List Report |
| 2745 | Where is Vendor Price List Report? | chat: exact configured menu path for Vendor Price List Report |
| 2746 | What is Vendor Price List Report? | chat: configured purpose of Vendor Price List Report |
| 2747 | Please navigate to Vendor Price List Report | navigate: Vendor Price List Report |
| 2748 | Show me where to find Vendor Price List Report | chat: configured menu path for Vendor Price List Report |
| 2749 | What filters are in Vendor Price List Report? | chat: configured report filters for Vendor Price List Report |
| 2750 | Show the Vendor Price List Report report | navigate: Vendor Price List Report; use existing report filters and Generate Report |
| 2751 | Take me to User Daily Task List | navigate: User Daily Task List |
| 2752 | Could you open User Daily Task List? | navigate: User Daily Task List |
| 2753 | Where is User Daily Task List? | chat: exact configured menu path for User Daily Task List |
| 2754 | What is User Daily Task List? | chat: configured purpose of User Daily Task List |
| 2755 | Please navigate to User Daily Task List | navigate: User Daily Task List |
| 2756 | Show me where to find User Daily Task List | chat: configured menu path for User Daily Task List |
| 2757 | What filters are in User Daily Task List? | chat: configured report filters for User Daily Task List |
| 2758 | Show the User Daily Task List report | navigate: User Daily Task List; use existing report filters and Generate Report |
| 2759 | Take me to Time Tracker | navigate: Time Tracker |
| 2760 | Could you open Time Tracker? | navigate: Time Tracker |
| 2761 | Where is Time Tracker? | chat: exact configured menu path for Time Tracker |
| 2762 | What is Time Tracker? | chat: configured purpose of Time Tracker |
| 2763 | Please navigate to Time Tracker | navigate: Time Tracker |
| 2764 | Show me where to find Time Tracker | chat: configured menu path for Time Tracker |
| 2765 | What filters are in Time Tracker? | chat: configured report filters for Time Tracker |
| 2766 | Show the Time Tracker report | navigate: Time Tracker; use existing report filters and Generate Report |
| 2767 | Take me to Purchase Order Register | navigate: Purchase Order Register |
| 2768 | Could you open Purchase Order Register? | navigate: Purchase Order Register |
| 2769 | Where is Purchase Order Register? | chat: exact configured menu path for Purchase Order Register |
| 2770 | What is Purchase Order Register? | chat: configured purpose of Purchase Order Register |
| 2771 | Please navigate to Purchase Order Register | navigate: Purchase Order Register |
| 2772 | Show me where to find Purchase Order Register | chat: configured menu path for Purchase Order Register |
| 2773 | What filters are in Purchase Order Register? | chat: configured report filters for Purchase Order Register |
| 2774 | Show the Purchase Order Register report | navigate: Purchase Order Register; use existing report filters and Generate Report |
| 2775 | Take me to Pending Purchase Indent for order | navigate: Pending Purchase Indent for order |
| 2776 | Could you open Pending Purchase Indent for order? | navigate: Pending Purchase Indent for order |
| 2777 | Where is Pending Purchase Indent for order? | chat: exact configured menu path for Pending Purchase Indent for order |
| 2778 | What is Pending Purchase Indent for order? | chat: configured purpose of Pending Purchase Indent for order |
| 2779 | Please navigate to Pending Purchase Indent for order | navigate: Pending Purchase Indent for order |
| 2780 | Show me where to find Pending Purchase Indent for order | chat: configured menu path for Pending Purchase Indent for order |
| 2781 | What filters are in Pending Purchase Indent for order? | chat: configured report filters for Pending Purchase Indent for order |
| 2782 | Show the Pending Purchase Indent for order report | navigate: Pending Purchase Indent for order; use existing report filters and Generate Report |
| 2783 | Take me to Pending Purchase Indent For GR | navigate: Pending Purchase Indent For GR |
| 2784 | Could you open Pending Purchase Indent For GR? | navigate: Pending Purchase Indent For GR |
| 2785 | Where is Pending Purchase Indent For GR? | chat: exact configured menu path for Pending Purchase Indent For GR |
| 2786 | What is Pending Purchase Indent For GR? | chat: configured purpose of Pending Purchase Indent For GR |
| 2787 | Please navigate to Pending Purchase Indent For GR | navigate: Pending Purchase Indent For GR |
| 2788 | Show me where to find Pending Purchase Indent For GR | chat: configured menu path for Pending Purchase Indent For GR |
| 2789 | What filters are in Pending Purchase Indent For GR? | chat: configured report filters for Pending Purchase Indent For GR |
| 2790 | Show the Pending Purchase Indent For GR report | navigate: Pending Purchase Indent For GR; use existing report filters and Generate Report |
| 2791 | Take me to GRN Register | navigate: GRN Register |
| 2792 | Could you open GRN Register? | navigate: GRN Register |
| 2793 | Where is GRN Register? | chat: exact configured menu path for GRN Register |
| 2794 | What is GRN Register? | chat: configured purpose of GRN Register |
| 2795 | Please navigate to GRN Register | navigate: GRN Register |
| 2796 | Show me where to find GRN Register | chat: configured menu path for GRN Register |
| 2797 | What filters are in GRN Register? | chat: configured report filters for GRN Register |
| 2798 | Show the GRN Register report | navigate: GRN Register; use existing report filters and Generate Report |
| 2799 | Take me to Inward QC Register | navigate: Inward QC Register |
| 2800 | Could you open Inward QC Register? | navigate: Inward QC Register |
| 2801 | Where is Inward QC Register? | chat: exact configured menu path for Inward QC Register |
| 2802 | What is Inward QC Register? | chat: configured purpose of Inward QC Register |
| 2803 | Please navigate to Inward QC Register | navigate: Inward QC Register |
| 2804 | Show me where to find Inward QC Register | chat: configured menu path for Inward QC Register |
| 2805 | What filters are in Inward QC Register? | chat: configured report filters for Inward QC Register |
| 2806 | Show the Inward QC Register report | navigate: Inward QC Register; use existing report filters and Generate Report |
| 2807 | Take me to User Wise Transactions List | navigate: User Wise Transactions List |
| 2808 | Could you open User Wise Transactions List? | navigate: User Wise Transactions List |
| 2809 | Where is User Wise Transactions List? | chat: exact configured menu path for User Wise Transactions List |
| 2810 | What is User Wise Transactions List? | chat: configured purpose of User Wise Transactions List |
| 2811 | Please navigate to User Wise Transactions List | navigate: User Wise Transactions List |
| 2812 | Show me where to find User Wise Transactions List | chat: configured menu path for User Wise Transactions List |
| 2813 | What filters are in User Wise Transactions List? | chat: configured report filters for User Wise Transactions List |
| 2814 | Show the User Wise Transactions List report | navigate: User Wise Transactions List; use existing report filters and Generate Report |
| 2815 | Take me to Pending Purchase Order to GRN | navigate: Pending Purchase Order to GRN |
| 2816 | Could you open Pending Purchase Order to GRN? | navigate: Pending Purchase Order to GRN |
| 2817 | Where is Pending Purchase Order to GRN? | chat: exact configured menu path for Pending Purchase Order to GRN |
| 2818 | What is Pending Purchase Order to GRN? | chat: configured purpose of Pending Purchase Order to GRN |
| 2819 | Please navigate to Pending Purchase Order to GRN | navigate: Pending Purchase Order to GRN |
| 2820 | Show me where to find Pending Purchase Order to GRN | chat: configured menu path for Pending Purchase Order to GRN |
| 2821 | What filters are in Pending Purchase Order to GRN? | chat: configured report filters for Pending Purchase Order to GRN |
| 2822 | Show the Pending Purchase Order to GRN report | navigate: Pending Purchase Order to GRN; use existing report filters and Generate Report |
| 2823 | Take me to Pending Payables | navigate: Pending Payables |
| 2824 | Could you open Pending Payables? | navigate: Pending Payables |
| 2825 | Where is Pending Payables? | chat: exact configured menu path for Pending Payables |
| 2826 | What is Pending Payables? | chat: configured purpose of Pending Payables |
| 2827 | Please navigate to Pending Payables | navigate: Pending Payables |
| 2828 | Show me where to find Pending Payables | chat: configured menu path for Pending Payables |
| 2829 | What filters are in Pending Payables? | chat: configured report filters for Pending Payables |
| 2830 | Show the Pending Payables report | navigate: Pending Payables; use existing report filters and Generate Report |
| 2831 | Take me to Purchase Invoice Register | navigate: Purchase Invoice Register |
| 2832 | Could you open Purchase Invoice Register? | navigate: Purchase Invoice Register |
| 2833 | Where is Purchase Invoice Register? | chat: exact configured menu path for Purchase Invoice Register |
| 2834 | What is Purchase Invoice Register? | chat: configured purpose of Purchase Invoice Register |
| 2835 | Please navigate to Purchase Invoice Register | navigate: Purchase Invoice Register |
| 2836 | Show me where to find Purchase Invoice Register | chat: configured menu path for Purchase Invoice Register |
| 2837 | What filters are in Purchase Invoice Register? | chat: configured report filters for Purchase Invoice Register |
| 2838 | Show the Purchase Invoice Register report | navigate: Purchase Invoice Register; use existing report filters and Generate Report |
| 2839 | Take me to Purchase Invoice Itemwise Register | navigate: Purchase Invoice Itemwise Register |
| 2840 | Could you open Purchase Invoice Itemwise Register? | navigate: Purchase Invoice Itemwise Register |
| 2841 | Where is Purchase Invoice Itemwise Register? | chat: exact configured menu path for Purchase Invoice Itemwise Register |
| 2842 | What is Purchase Invoice Itemwise Register? | chat: configured purpose of Purchase Invoice Itemwise Register |
| 2843 | Please navigate to Purchase Invoice Itemwise Register | navigate: Purchase Invoice Itemwise Register |
| 2844 | Show me where to find Purchase Invoice Itemwise Register | chat: configured menu path for Purchase Invoice Itemwise Register |
| 2845 | What filters are in Purchase Invoice Itemwise Register? | chat: configured report filters for Purchase Invoice Itemwise Register |
| 2846 | Show the Purchase Invoice Itemwise Register report | navigate: Purchase Invoice Itemwise Register; use existing report filters and Generate Report |
| 2847 | Take me to Sales Register | navigate: Sales Register |
| 2848 | Could you open Sales Register? | navigate: Sales Register |
| 2849 | Where is Sales Register? | chat: exact configured menu path for Sales Register |
| 2850 | What is Sales Register? | chat: configured purpose of Sales Register |
| 2851 | Please navigate to Sales Register | navigate: Sales Register |
| 2852 | Show me where to find Sales Register | chat: configured menu path for Sales Register |
| 2853 | What filters are in Sales Register? | chat: configured report filters for Sales Register |
| 2854 | Show the Sales Register report | navigate: Sales Register; use existing report filters and Generate Report |
| 2855 | Take me to Enquiry Register | navigate: Enquiry Register |
| 2856 | Could you open Enquiry Register? | navigate: Enquiry Register |
| 2857 | Where is Enquiry Register? | chat: exact configured menu path for Enquiry Register |
| 2858 | What is Enquiry Register? | chat: configured purpose of Enquiry Register |
| 2859 | Please navigate to Enquiry Register | navigate: Enquiry Register |
| 2860 | Show me where to find Enquiry Register | chat: configured menu path for Enquiry Register |
| 2861 | What filters are in Enquiry Register? | chat: configured report filters for Enquiry Register |
| 2862 | Show the Enquiry Register report | navigate: Enquiry Register; use existing report filters and Generate Report |
| 2863 | Take me to Sales Order Register | navigate: Sales Order Register |
| 2864 | Could you open Sales Order Register? | navigate: Sales Order Register |
| 2865 | Where is Sales Order Register? | chat: exact configured menu path for Sales Order Register |
| 2866 | What is Sales Order Register? | chat: configured purpose of Sales Order Register |
| 2867 | Please navigate to Sales Order Register | navigate: Sales Order Register |
| 2868 | Show me where to find Sales Order Register | chat: configured menu path for Sales Order Register |
| 2869 | What filters are in Sales Order Register? | chat: configured report filters for Sales Order Register |
| 2870 | Show the Sales Order Register report | navigate: Sales Order Register; use existing report filters and Generate Report |
| 2871 | Take me to Sales Register Headerwise | navigate: Sales Register Headerwise |
| 2872 | Could you open Sales Register Headerwise? | navigate: Sales Register Headerwise |
| 2873 | Where is Sales Register Headerwise? | chat: exact configured menu path for Sales Register Headerwise |
| 2874 | What is Sales Register Headerwise? | chat: configured purpose of Sales Register Headerwise |
| 2875 | Please navigate to Sales Register Headerwise | navigate: Sales Register Headerwise |
| 2876 | Show me where to find Sales Register Headerwise | chat: configured menu path for Sales Register Headerwise |
| 2877 | What filters are in Sales Register Headerwise? | chat: configured report filters for Sales Register Headerwise |
| 2878 | Show the Sales Register Headerwise report | navigate: Sales Register Headerwise; use existing report filters and Generate Report |
| 2879 | Take me to Sales Quotation Register | navigate: Sales Quotation Register |
| 2880 | Could you open Sales Quotation Register? | navigate: Sales Quotation Register |
| 2881 | Where is Sales Quotation Register? | chat: exact configured menu path for Sales Quotation Register |
| 2882 | What is Sales Quotation Register? | chat: configured purpose of Sales Quotation Register |
| 2883 | Please navigate to Sales Quotation Register | navigate: Sales Quotation Register |
| 2884 | Show me where to find Sales Quotation Register | chat: configured menu path for Sales Quotation Register |
| 2885 | What filters are in Sales Quotation Register? | chat: configured report filters for Sales Quotation Register |
| 2886 | Show the Sales Quotation Register report | navigate: Sales Quotation Register; use existing report filters and Generate Report |
| 2887 | Take me to Sales Order Created & Closed | navigate: Sales Order Created & Closed |
| 2888 | Could you open Sales Order Created & Closed? | navigate: Sales Order Created & Closed |
| 2889 | Where is Sales Order Created & Closed? | chat: exact configured menu path for Sales Order Created & Closed |
| 2890 | What is Sales Order Created & Closed? | chat: configured purpose of Sales Order Created & Closed |
| 2891 | Please navigate to Sales Order Created & Closed | navigate: Sales Order Created & Closed |
| 2892 | Show me where to find Sales Order Created & Closed | chat: configured menu path for Sales Order Created & Closed |
| 2893 | What filters are in Sales Order Created & Closed? | chat: configured report filters for Sales Order Created & Closed |
| 2894 | Show the Sales Order Created & Closed report | navigate: Sales Order Created & Closed; use existing report filters and Generate Report |
| 2895 | Take me to Sales Quotation Register Headerwise | navigate: Sales Quotation Register Headerwise |
| 2896 | Could you open Sales Quotation Register Headerwise? | navigate: Sales Quotation Register Headerwise |
| 2897 | Where is Sales Quotation Register Headerwise? | chat: exact configured menu path for Sales Quotation Register Headerwise |
| 2898 | What is Sales Quotation Register Headerwise? | chat: configured purpose of Sales Quotation Register Headerwise |
| 2899 | Please navigate to Sales Quotation Register Headerwise | navigate: Sales Quotation Register Headerwise |
| 2900 | Show me where to find Sales Quotation Register Headerwise | chat: configured menu path for Sales Quotation Register Headerwise |
| 2901 | What filters are in Sales Quotation Register Headerwise? | chat: configured report filters for Sales Quotation Register Headerwise |
| 2902 | Show the Sales Quotation Register Headerwise report | navigate: Sales Quotation Register Headerwise; use existing report filters and Generate Report |
| 2903 | Take me to Sales Order Created & Closed Headerwise | navigate: Sales Order Created & Closed Headerwise |
| 2904 | Could you open Sales Order Created & Closed Headerwise? | navigate: Sales Order Created & Closed Headerwise |
| 2905 | Where is Sales Order Created & Closed Headerwise? | chat: exact configured menu path for Sales Order Created & Closed Headerwise |
| 2906 | What is Sales Order Created & Closed Headerwise? | chat: configured purpose of Sales Order Created & Closed Headerwise |
| 2907 | Please navigate to Sales Order Created & Closed Headerwise | navigate: Sales Order Created & Closed Headerwise |
| 2908 | Show me where to find Sales Order Created & Closed Headerwise | chat: configured menu path for Sales Order Created & Closed Headerwise |
| 2909 | What filters are in Sales Order Created & Closed Headerwise? | chat: configured report filters for Sales Order Created & Closed Headerwise |
| 2910 | Show the Sales Order Created & Closed Headerwise report | navigate: Sales Order Created & Closed Headerwise; use existing report filters and Generate Report |
| 2911 | Take me to Credit Note Register | navigate: Credit Note Register |
| 2912 | Could you open Credit Note Register? | navigate: Credit Note Register |
| 2913 | Where is Credit Note Register? | chat: exact configured menu path for Credit Note Register |
| 2914 | What is Credit Note Register? | chat: configured purpose of Credit Note Register |
| 2915 | Please navigate to Credit Note Register | navigate: Credit Note Register |
| 2916 | Show me where to find Credit Note Register | chat: configured menu path for Credit Note Register |
| 2917 | What filters are in Credit Note Register? | chat: configured report filters for Credit Note Register |
| 2918 | Show the Credit Note Register report | navigate: Credit Note Register; use existing report filters and Generate Report |
| 2919 | Take me to Proforma Invoice Register | navigate: Proforma Invoice Register |
| 2920 | Could you open Proforma Invoice Register? | navigate: Proforma Invoice Register |
| 2921 | Where is Proforma Invoice Register? | chat: exact configured menu path for Proforma Invoice Register |
| 2922 | What is Proforma Invoice Register? | chat: configured purpose of Proforma Invoice Register |
| 2923 | Please navigate to Proforma Invoice Register | navigate: Proforma Invoice Register |
| 2924 | Show me where to find Proforma Invoice Register | chat: configured menu path for Proforma Invoice Register |
| 2925 | What filters are in Proforma Invoice Register? | chat: configured report filters for Proforma Invoice Register |
| 2926 | Show the Proforma Invoice Register report | navigate: Proforma Invoice Register; use existing report filters and Generate Report |
| 2927 | Take me to Pending Sales Order for Work Order | navigate: Pending Sales Order for Work Order |
| 2928 | Could you open Pending Sales Order for Work Order? | navigate: Pending Sales Order for Work Order |
| 2929 | Where is Pending Sales Order for Work Order? | chat: exact configured menu path for Pending Sales Order for Work Order |
| 2930 | What is Pending Sales Order for Work Order? | chat: configured purpose of Pending Sales Order for Work Order |
| 2931 | Please navigate to Pending Sales Order for Work Order | navigate: Pending Sales Order for Work Order |
| 2932 | Show me where to find Pending Sales Order for Work Order | chat: configured menu path for Pending Sales Order for Work Order |
| 2933 | What filters are in Pending Sales Order for Work Order? | chat: configured report filters for Pending Sales Order for Work Order |
| 2934 | Show the Pending Sales Order for Work Order report | navigate: Pending Sales Order for Work Order; use existing report filters and Generate Report |
| 2935 | Take me to Pending Sales Order for Invoice | navigate: Pending Sales Order for Invoice |
| 2936 | Could you open Pending Sales Order for Invoice? | navigate: Pending Sales Order for Invoice |
| 2937 | Where is Pending Sales Order for Invoice? | chat: exact configured menu path for Pending Sales Order for Invoice |
| 2938 | What is Pending Sales Order for Invoice? | chat: configured purpose of Pending Sales Order for Invoice |
| 2939 | Please navigate to Pending Sales Order for Invoice | navigate: Pending Sales Order for Invoice |
| 2940 | Show me where to find Pending Sales Order for Invoice | chat: configured menu path for Pending Sales Order for Invoice |
| 2941 | What filters are in Pending Sales Order for Invoice? | chat: configured report filters for Pending Sales Order for Invoice |
| 2942 | Show the Pending Sales Order for Invoice report | navigate: Pending Sales Order for Invoice; use existing report filters and Generate Report |
| 2943 | Take me to Pending Enquiry For QUotation | navigate: Pending Enquiry For QUotation |
| 2944 | Could you open Pending Enquiry For QUotation? | navigate: Pending Enquiry For QUotation |
| 2945 | Where is Pending Enquiry For QUotation? | chat: exact configured menu path for Pending Enquiry For QUotation |
| 2946 | What is Pending Enquiry For QUotation? | chat: configured purpose of Pending Enquiry For QUotation |
| 2947 | Please navigate to Pending Enquiry For QUotation | navigate: Pending Enquiry For QUotation |
| 2948 | Show me where to find Pending Enquiry For QUotation | chat: configured menu path for Pending Enquiry For QUotation |
| 2949 | What filters are in Pending Enquiry For QUotation? | chat: configured report filters for Pending Enquiry For QUotation |
| 2950 | Show the Pending Enquiry For QUotation report | navigate: Pending Enquiry For QUotation; use existing report filters and Generate Report |
| 2951 | Take me to Pending Receivables | navigate: Pending Receivables |
| 2952 | Could you open Pending Receivables? | navigate: Pending Receivables |
| 2953 | Where is Pending Receivables? | chat: exact configured menu path for Pending Receivables |
| 2954 | What is Pending Receivables? | chat: configured purpose of Pending Receivables |
| 2955 | Please navigate to Pending Receivables | navigate: Pending Receivables |
| 2956 | Show me where to find Pending Receivables | chat: configured menu path for Pending Receivables |
| 2957 | What filters are in Pending Receivables? | chat: configured report filters for Pending Receivables |
| 2958 | Show the Pending Receivables report | navigate: Pending Receivables; use existing report filters and Generate Report |
| 2959 | Take me to DC Register Headerwise | navigate: DC Register Headerwise |
| 2960 | Could you open DC Register Headerwise? | navigate: DC Register Headerwise |
| 2961 | Where is DC Register Headerwise? | chat: exact configured menu path for DC Register Headerwise |
| 2962 | What is DC Register Headerwise? | chat: configured purpose of DC Register Headerwise |
| 2963 | Please navigate to DC Register Headerwise | navigate: DC Register Headerwise |
| 2964 | Show me where to find DC Register Headerwise | chat: configured menu path for DC Register Headerwise |
| 2965 | What filters are in DC Register Headerwise? | chat: configured report filters for DC Register Headerwise |
| 2966 | Show the DC Register Headerwise report | navigate: DC Register Headerwise; use existing report filters and Generate Report |
| 2967 | Take me to DC Register | navigate: DC Register |
| 2968 | Could you open DC Register? | navigate: DC Register |
| 2969 | Where is DC Register? | chat: exact configured menu path for DC Register |
| 2970 | What is DC Register? | chat: configured purpose of DC Register |
| 2971 | Please navigate to DC Register | navigate: DC Register |
| 2972 | Show me where to find DC Register | chat: configured menu path for DC Register |
| 2973 | What filters are in DC Register? | chat: configured report filters for DC Register |
| 2974 | Show the DC Register report | navigate: DC Register; use existing report filters and Generate Report |
| 2975 | Take me to Pending Work Order for Production Output | navigate: Pending Work Order for Production Output |
| 2976 | Could you open Pending Work Order for Production Output? | navigate: Pending Work Order for Production Output |
| 2977 | Where is Pending Work Order for Production Output? | chat: exact configured menu path for Pending Work Order for Production Output |
| 2978 | What is Pending Work Order for Production Output? | chat: configured purpose of Pending Work Order for Production Output |
| 2979 | Please navigate to Pending Work Order for Production Output | navigate: Pending Work Order for Production Output |
| 2980 | Show me where to find Pending Work Order for Production Output | chat: configured menu path for Pending Work Order for Production Output |
| 2981 | What filters are in Pending Work Order for Production Output? | chat: configured report filters for Pending Work Order for Production Output |
| 2982 | Show the Pending Work Order for Production Output report | navigate: Pending Work Order for Production Output; use existing report filters and Generate Report |
| 2983 | Take me to Pending Outsource DC to Receipt | navigate: Pending Outsource DC to Receipt |
| 2984 | Could you open Pending Outsource DC to Receipt? | navigate: Pending Outsource DC to Receipt |
| 2985 | Where is Pending Outsource DC to Receipt? | chat: exact configured menu path for Pending Outsource DC to Receipt |
| 2986 | What is Pending Outsource DC to Receipt? | chat: configured purpose of Pending Outsource DC to Receipt |
| 2987 | Please navigate to Pending Outsource DC to Receipt | navigate: Pending Outsource DC to Receipt |
| 2988 | Show me where to find Pending Outsource DC to Receipt | chat: configured menu path for Pending Outsource DC to Receipt |
| 2989 | What filters are in Pending Outsource DC to Receipt? | chat: configured report filters for Pending Outsource DC to Receipt |
| 2990 | Show the Pending Outsource DC to Receipt report | navigate: Pending Outsource DC to Receipt; use existing report filters and Generate Report |
| 2991 | Take me to Outsource DC Register Headerwise | navigate: Outsource DC Register Headerwise |
| 2992 | Could you open Outsource DC Register Headerwise? | navigate: Outsource DC Register Headerwise |
| 2993 | Where is Outsource DC Register Headerwise? | chat: exact configured menu path for Outsource DC Register Headerwise |
| 2994 | What is Outsource DC Register Headerwise? | chat: configured purpose of Outsource DC Register Headerwise |
| 2995 | Please navigate to Outsource DC Register Headerwise | navigate: Outsource DC Register Headerwise |
| 2996 | Show me where to find Outsource DC Register Headerwise | chat: configured menu path for Outsource DC Register Headerwise |
| 2997 | What filters are in Outsource DC Register Headerwise? | chat: configured report filters for Outsource DC Register Headerwise |
| 2998 | Show the Outsource DC Register Headerwise report | navigate: Outsource DC Register Headerwise; use existing report filters and Generate Report |
| 2999 | Take me to Outsource DC Register | navigate: Outsource DC Register |
| 3000 | Could you open Outsource DC Register? | navigate: Outsource DC Register |
| 3001 | Where is Outsource DC Register? | chat: exact configured menu path for Outsource DC Register |
| 3002 | What is Outsource DC Register? | chat: configured purpose of Outsource DC Register |
| 3003 | Please navigate to Outsource DC Register | navigate: Outsource DC Register |
| 3004 | Show me where to find Outsource DC Register | chat: configured menu path for Outsource DC Register |
| 3005 | What filters are in Outsource DC Register? | chat: configured report filters for Outsource DC Register |
| 3006 | Show the Outsource DC Register report | navigate: Outsource DC Register; use existing report filters and Generate Report |
| 3007 | Take me to Outsource DC Register Created to Closed | navigate: Outsource DC Register Created to Closed |
| 3008 | Could you open Outsource DC Register Created to Closed? | navigate: Outsource DC Register Created to Closed |
| 3009 | Where is Outsource DC Register Created to Closed? | chat: exact configured menu path for Outsource DC Register Created to Closed |
| 3010 | What is Outsource DC Register Created to Closed? | chat: configured purpose of Outsource DC Register Created to Closed |
| 3011 | Please navigate to Outsource DC Register Created to Closed | navigate: Outsource DC Register Created to Closed |
| 3012 | Show me where to find Outsource DC Register Created to Closed | chat: configured menu path for Outsource DC Register Created to Closed |
| 3013 | What filters are in Outsource DC Register Created to Closed? | chat: configured report filters for Outsource DC Register Created to Closed |
| 3014 | Show the Outsource DC Register Created to Closed report | navigate: Outsource DC Register Created to Closed; use existing report filters and Generate Report |
| 3015 | Take me to Outsource Receipt Register | navigate: Outsource Receipt Register |
| 3016 | Could you open Outsource Receipt Register? | navigate: Outsource Receipt Register |
| 3017 | Where is Outsource Receipt Register? | chat: exact configured menu path for Outsource Receipt Register |
| 3018 | What is Outsource Receipt Register? | chat: configured purpose of Outsource Receipt Register |
| 3019 | Please navigate to Outsource Receipt Register | navigate: Outsource Receipt Register |
| 3020 | Show me where to find Outsource Receipt Register | chat: configured menu path for Outsource Receipt Register |
| 3021 | What filters are in Outsource Receipt Register? | chat: configured report filters for Outsource Receipt Register |
| 3022 | Show the Outsource Receipt Register report | navigate: Outsource Receipt Register; use existing report filters and Generate Report |
| 3023 | Take me to Rejection Note Register | navigate: Rejection Note Register |
| 3024 | Could you open Rejection Note Register? | navigate: Rejection Note Register |
| 3025 | Where is Rejection Note Register? | chat: exact configured menu path for Rejection Note Register |
| 3026 | What is Rejection Note Register? | chat: configured purpose of Rejection Note Register |
| 3027 | Please navigate to Rejection Note Register | navigate: Rejection Note Register |
| 3028 | Show me where to find Rejection Note Register | chat: configured menu path for Rejection Note Register |
| 3029 | What filters are in Rejection Note Register? | chat: configured report filters for Rejection Note Register |
| 3030 | Show the Rejection Note Register report | navigate: Rejection Note Register; use existing report filters and Generate Report |
| 3031 | Take me to Pending Jobwork Inward for Quality | navigate: Pending Jobwork Inward for Quality |
| 3032 | Could you open Pending Jobwork Inward for Quality? | navigate: Pending Jobwork Inward for Quality |
| 3033 | Where is Pending Jobwork Inward for Quality? | chat: exact configured menu path for Pending Jobwork Inward for Quality |
| 3034 | What is Pending Jobwork Inward for Quality? | chat: configured purpose of Pending Jobwork Inward for Quality |
| 3035 | Please navigate to Pending Jobwork Inward for Quality | navigate: Pending Jobwork Inward for Quality |
| 3036 | Show me where to find Pending Jobwork Inward for Quality | chat: configured menu path for Pending Jobwork Inward for Quality |
| 3037 | What filters are in Pending Jobwork Inward for Quality? | chat: configured report filters for Pending Jobwork Inward for Quality |
| 3038 | Show the Pending Jobwork Inward for Quality report | navigate: Pending Jobwork Inward for Quality; use existing report filters and Generate Report |
| 3039 | Take me to Executed Sales Order Register | navigate: Executed Sales Order Register |
| 3040 | Could you open Executed Sales Order Register? | navigate: Executed Sales Order Register |
| 3041 | Where is Executed Sales Order Register? | chat: exact configured menu path for Executed Sales Order Register |
| 3042 | What is Executed Sales Order Register? | chat: configured purpose of Executed Sales Order Register |
| 3043 | Please navigate to Executed Sales Order Register | navigate: Executed Sales Order Register |
| 3044 | Show me where to find Executed Sales Order Register | chat: configured menu path for Executed Sales Order Register |
| 3045 | What filters are in Executed Sales Order Register? | chat: configured report filters for Executed Sales Order Register |
| 3046 | Show the Executed Sales Order Register report | navigate: Executed Sales Order Register; use existing report filters and Generate Report |
| 3047 | Take me to Terminated Sales Order Register | navigate: Terminated Sales Order Register |
| 3048 | Could you open Terminated Sales Order Register? | navigate: Terminated Sales Order Register |
| 3049 | Where is Terminated Sales Order Register? | chat: exact configured menu path for Terminated Sales Order Register |
| 3050 | What is Terminated Sales Order Register? | chat: configured purpose of Terminated Sales Order Register |
| 3051 | Please navigate to Terminated Sales Order Register | navigate: Terminated Sales Order Register |
| 3052 | Show me where to find Terminated Sales Order Register | chat: configured menu path for Terminated Sales Order Register |
| 3053 | What filters are in Terminated Sales Order Register? | chat: configured report filters for Terminated Sales Order Register |
| 3054 | Show the Terminated Sales Order Register report | navigate: Terminated Sales Order Register; use existing report filters and Generate Report |
| 3055 | Take me to Project Order Register | navigate: Project Order Register |
| 3056 | Could you open Project Order Register? | navigate: Project Order Register |
| 3057 | Where is Project Order Register? | chat: exact configured menu path for Project Order Register |
| 3058 | What is Project Order Register? | chat: configured purpose of Project Order Register |
| 3059 | Please navigate to Project Order Register | navigate: Project Order Register |
| 3060 | Show me where to find Project Order Register | chat: configured menu path for Project Order Register |
| 3061 | What filters are in Project Order Register? | chat: configured report filters for Project Order Register |
| 3062 | Show the Project Order Register report | navigate: Project Order Register; use existing report filters and Generate Report |
| 3063 | Take me to Pending Project Order Register | navigate: Pending Project Order Register |
| 3064 | Could you open Pending Project Order Register? | navigate: Pending Project Order Register |
| 3065 | Where is Pending Project Order Register? | chat: exact configured menu path for Pending Project Order Register |
| 3066 | What is Pending Project Order Register? | chat: configured purpose of Pending Project Order Register |
| 3067 | Please navigate to Pending Project Order Register | navigate: Pending Project Order Register |
| 3068 | Show me where to find Pending Project Order Register | chat: configured menu path for Pending Project Order Register |
| 3069 | What filters are in Pending Project Order Register? | chat: configured report filters for Pending Project Order Register |
| 3070 | Show the Pending Project Order Register report | navigate: Pending Project Order Register; use existing report filters and Generate Report |
| 3071 | Take me to Executed Purchase Order Register | navigate: Executed Purchase Order Register |
| 3072 | Could you open Executed Purchase Order Register? | navigate: Executed Purchase Order Register |
| 3073 | Where is Executed Purchase Order Register? | chat: exact configured menu path for Executed Purchase Order Register |
| 3074 | What is Executed Purchase Order Register? | chat: configured purpose of Executed Purchase Order Register |
| 3075 | Please navigate to Executed Purchase Order Register | navigate: Executed Purchase Order Register |
| 3076 | Show me where to find Executed Purchase Order Register | chat: configured menu path for Executed Purchase Order Register |
| 3077 | What filters are in Executed Purchase Order Register? | chat: configured report filters for Executed Purchase Order Register |
| 3078 | Show the Executed Purchase Order Register report | navigate: Executed Purchase Order Register; use existing report filters and Generate Report |
| 3079 | Take me to Terminated Purchase Order Register | navigate: Terminated Purchase Order Register |
| 3080 | Could you open Terminated Purchase Order Register? | navigate: Terminated Purchase Order Register |
| 3081 | Where is Terminated Purchase Order Register? | chat: exact configured menu path for Terminated Purchase Order Register |
| 3082 | What is Terminated Purchase Order Register? | chat: configured purpose of Terminated Purchase Order Register |
| 3083 | Please navigate to Terminated Purchase Order Register | navigate: Terminated Purchase Order Register |
| 3084 | Show me where to find Terminated Purchase Order Register | chat: configured menu path for Terminated Purchase Order Register |
| 3085 | What filters are in Terminated Purchase Order Register? | chat: configured report filters for Terminated Purchase Order Register |
| 3086 | Show the Terminated Purchase Order Register report | navigate: Terminated Purchase Order Register; use existing report filters and Generate Report |
| 3087 | Take me to Procurement Registers | navigate: Procurement Registers |
| 3088 | Could you open Procurement Registers? | navigate: Procurement Registers |
| 3089 | Where is Procurement Registers? | chat: exact configured menu path for Procurement Registers |
| 3090 | What is Procurement Registers? | chat: configured purpose of Procurement Registers |
| 3091 | Please navigate to Procurement Registers | navigate: Procurement Registers |
| 3092 | Show me where to find Procurement Registers | chat: configured menu path for Procurement Registers |
| 3093 | What filters are in Procurement Registers? | chat: configured report filters for Procurement Registers |
| 3094 | Show the Procurement Registers report | navigate: Procurement Registers; use existing report filters and Generate Report |
| 3095 | Take me to Planned Vs Work Orders | navigate: Planned Vs Work Orders |
| 3096 | Could you open Planned Vs Work Orders? | navigate: Planned Vs Work Orders |
| 3097 | Where is Planned Vs Work Orders? | chat: exact configured menu path for Planned Vs Work Orders |
| 3098 | What is Planned Vs Work Orders? | chat: configured purpose of Planned Vs Work Orders |
| 3099 | Please navigate to Planned Vs Work Orders | navigate: Planned Vs Work Orders |
| 3100 | Show me where to find Planned Vs Work Orders | chat: configured menu path for Planned Vs Work Orders |
| 3101 | What filters are in Planned Vs Work Orders? | chat: configured report filters for Planned Vs Work Orders |
| 3102 | Show the Planned Vs Work Orders report | navigate: Planned Vs Work Orders; use existing report filters and Generate Report |
| 3103 | Take me to Procurement Vs Planned | navigate: Procurement Vs Planned |
| 3104 | Could you open Procurement Vs Planned? | navigate: Procurement Vs Planned |
| 3105 | Where is Procurement Vs Planned? | chat: exact configured menu path for Procurement Vs Planned |
| 3106 | What is Procurement Vs Planned? | chat: configured purpose of Procurement Vs Planned |
| 3107 | Please navigate to Procurement Vs Planned | navigate: Procurement Vs Planned |
| 3108 | Show me where to find Procurement Vs Planned | chat: configured menu path for Procurement Vs Planned |
| 3109 | What filters are in Procurement Vs Planned? | chat: configured report filters for Procurement Vs Planned |
| 3110 | Show the Procurement Vs Planned report | navigate: Procurement Vs Planned; use existing report filters and Generate Report |
| 3111 | Take me to Project Execution Vs Planned | navigate: Project Execution Vs Planned |
| 3112 | Could you open Project Execution Vs Planned? | navigate: Project Execution Vs Planned |
| 3113 | Where is Project Execution Vs Planned? | chat: exact configured menu path for Project Execution Vs Planned |
| 3114 | What is Project Execution Vs Planned? | chat: configured purpose of Project Execution Vs Planned |
| 3115 | Please navigate to Project Execution Vs Planned | navigate: Project Execution Vs Planned |
| 3116 | Show me where to find Project Execution Vs Planned | chat: configured menu path for Project Execution Vs Planned |
| 3117 | What filters are in Project Execution Vs Planned? | chat: configured report filters for Project Execution Vs Planned |
| 3118 | Show the Project Execution Vs Planned report | navigate: Project Execution Vs Planned; use existing report filters and Generate Report |
| 3119 | Take me to Dispatch Vs Planned | navigate: Dispatch Vs Planned |
| 3120 | Could you open Dispatch Vs Planned? | navigate: Dispatch Vs Planned |
| 3121 | Where is Dispatch Vs Planned? | chat: exact configured menu path for Dispatch Vs Planned |
| 3122 | What is Dispatch Vs Planned? | chat: configured purpose of Dispatch Vs Planned |
| 3123 | Please navigate to Dispatch Vs Planned | navigate: Dispatch Vs Planned |
| 3124 | Show me where to find Dispatch Vs Planned | chat: configured menu path for Dispatch Vs Planned |
| 3125 | What filters are in Dispatch Vs Planned? | chat: configured report filters for Dispatch Vs Planned |
| 3126 | Show the Dispatch Vs Planned report | navigate: Dispatch Vs Planned; use existing report filters and Generate Report |
| 3127 | Take me to Production Vs Planned | navigate: Production Vs Planned |
| 3128 | Could you open Production Vs Planned? | navigate: Production Vs Planned |
| 3129 | Where is Production Vs Planned? | chat: exact configured menu path for Production Vs Planned |
| 3130 | What is Production Vs Planned? | chat: configured purpose of Production Vs Planned |
| 3131 | Please navigate to Production Vs Planned | navigate: Production Vs Planned |
| 3132 | Show me where to find Production Vs Planned | chat: configured menu path for Production Vs Planned |
| 3133 | What filters are in Production Vs Planned? | chat: configured report filters for Production Vs Planned |
| 3134 | Show the Production Vs Planned report | navigate: Production Vs Planned; use existing report filters and Generate Report |
| 3135 | Take me to Material Issue Register | navigate: Material Issue Register |
| 3136 | Could you open Material Issue Register? | navigate: Material Issue Register |
| 3137 | Where is Material Issue Register? | chat: exact configured menu path for Material Issue Register |
| 3138 | What is Material Issue Register? | chat: configured purpose of Material Issue Register |
| 3139 | Please navigate to Material Issue Register | navigate: Material Issue Register |
| 3140 | Show me where to find Material Issue Register | chat: configured menu path for Material Issue Register |
| 3141 | What filters are in Material Issue Register? | chat: configured report filters for Material Issue Register |
| 3142 | Show the Material Issue Register report | navigate: Material Issue Register; use existing report filters and Generate Report |
| 3143 | Take me to Jobwork Receipt Register | navigate: Jobwork Receipt Register |
| 3144 | Could you open Jobwork Receipt Register? | navigate: Jobwork Receipt Register |
| 3145 | Where is Jobwork Receipt Register? | chat: exact configured menu path for Jobwork Receipt Register |
| 3146 | What is Jobwork Receipt Register? | chat: configured purpose of Jobwork Receipt Register |
| 3147 | Please navigate to Jobwork Receipt Register | navigate: Jobwork Receipt Register |
| 3148 | Show me where to find Jobwork Receipt Register | chat: configured menu path for Jobwork Receipt Register |
| 3149 | What filters are in Jobwork Receipt Register? | chat: configured report filters for Jobwork Receipt Register |
| 3150 | Show the Jobwork Receipt Register report | navigate: Jobwork Receipt Register; use existing report filters and Generate Report |
| 3151 | Take me to BOM Register | navigate: BOM Register |
| 3152 | Could you open BOM Register? | navigate: BOM Register |
| 3153 | Where is BOM Register? | chat: exact configured menu path for BOM Register |
| 3154 | What is BOM Register? | chat: configured purpose of BOM Register |
| 3155 | Please navigate to BOM Register | navigate: BOM Register |
| 3156 | Show me where to find BOM Register | chat: configured menu path for BOM Register |
| 3157 | What filters are in BOM Register? | chat: configured report filters for BOM Register |
| 3158 | Show the BOM Register report | navigate: BOM Register; use existing report filters and Generate Report |
| 3159 | Take me to Production Register | navigate: Production Register |
| 3160 | Could you open Production Register? | navigate: Production Register |
| 3161 | Where is Production Register? | chat: exact configured menu path for Production Register |
| 3162 | What is Production Register? | chat: configured purpose of Production Register |
| 3163 | Please navigate to Production Register | navigate: Production Register |
| 3164 | Show me where to find Production Register | chat: configured menu path for Production Register |
| 3165 | What filters are in Production Register? | chat: configured report filters for Production Register |
| 3166 | Show the Production Register report | navigate: Production Register; use existing report filters and Generate Report |
| 3167 | Take me to Inward QC Status Register | navigate: Inward QC Status Register |
| 3168 | Could you open Inward QC Status Register? | navigate: Inward QC Status Register |
| 3169 | Where is Inward QC Status Register? | chat: exact configured menu path for Inward QC Status Register |
| 3170 | What is Inward QC Status Register? | chat: configured purpose of Inward QC Status Register |
| 3171 | Please navigate to Inward QC Status Register | navigate: Inward QC Status Register |
| 3172 | Show me where to find Inward QC Status Register | chat: configured menu path for Inward QC Status Register |
| 3173 | What filters are in Inward QC Status Register? | chat: configured report filters for Inward QC Status Register |
| 3174 | Show the Inward QC Status Register report | navigate: Inward QC Status Register; use existing report filters and Generate Report |
| 3175 | Take me to In-process QC Status Register | navigate: In-process QC Status Register |
| 3176 | Could you open In-process QC Status Register? | navigate: In-process QC Status Register |
| 3177 | Where is In-process QC Status Register? | chat: exact configured menu path for In-process QC Status Register |
| 3178 | What is In-process QC Status Register? | chat: configured purpose of In-process QC Status Register |
| 3179 | Please navigate to In-process QC Status Register | navigate: In-process QC Status Register |
| 3180 | Show me where to find In-process QC Status Register | chat: configured menu path for In-process QC Status Register |
| 3181 | What filters are in In-process QC Status Register? | chat: configured report filters for In-process QC Status Register |
| 3182 | Show the In-process QC Status Register report | navigate: In-process QC Status Register; use existing report filters and Generate Report |
| 3183 | Take me to Outward QC Status Register | navigate: Outward QC Status Register |
| 3184 | Could you open Outward QC Status Register? | navigate: Outward QC Status Register |
| 3185 | Where is Outward QC Status Register? | chat: exact configured menu path for Outward QC Status Register |
| 3186 | What is Outward QC Status Register? | chat: configured purpose of Outward QC Status Register |
| 3187 | Please navigate to Outward QC Status Register | navigate: Outward QC Status Register |
| 3188 | Show me where to find Outward QC Status Register | chat: configured menu path for Outward QC Status Register |
| 3189 | What filters are in Outward QC Status Register? | chat: configured report filters for Outward QC Status Register |
| 3190 | Show the Outward QC Status Register report | navigate: Outward QC Status Register; use existing report filters and Generate Report |
| 3191 | Take me to Job Work QC Register | navigate: Job Work QC Register |
| 3192 | Could you open Job Work QC Register? | navigate: Job Work QC Register |
| 3193 | Where is Job Work QC Register? | chat: exact configured menu path for Job Work QC Register |
| 3194 | What is Job Work QC Register? | chat: configured purpose of Job Work QC Register |
| 3195 | Please navigate to Job Work QC Register | navigate: Job Work QC Register |
| 3196 | Show me where to find Job Work QC Register | chat: configured menu path for Job Work QC Register |
| 3197 | What filters are in Job Work QC Register? | chat: configured report filters for Job Work QC Register |
| 3198 | Show the Job Work QC Register report | navigate: Job Work QC Register; use existing report filters and Generate Report |
| 3199 | Take me to Stock List | navigate: Stock List |
| 3200 | Could you open Stock List? | navigate: Stock List |
| 3201 | Where is Stock List? | chat: exact configured menu path for Stock List |
| 3202 | What is Stock List? | chat: configured purpose of Stock List |
| 3203 | Please navigate to Stock List | navigate: Stock List |
| 3204 | Show me where to find Stock List | chat: configured menu path for Stock List |
| 3205 | What filters are in Stock List? | chat: configured report filters for Stock List |
| 3206 | Show the Stock List report | navigate: Stock List; use existing report filters and Generate Report |
| 3207 | Take me to Inventory Ageing | navigate: Inventory Ageing |
| 3208 | Could you open Inventory Ageing? | navigate: Inventory Ageing |
| 3209 | Where is Inventory Ageing? | chat: exact configured menu path for Inventory Ageing |
| 3210 | What is Inventory Ageing? | chat: configured purpose of Inventory Ageing |
| 3211 | Please navigate to Inventory Ageing | navigate: Inventory Ageing |
| 3212 | Show me where to find Inventory Ageing | chat: configured menu path for Inventory Ageing |
| 3213 | What filters are in Inventory Ageing? | chat: configured report filters for Inventory Ageing |
| 3214 | Show the Inventory Ageing report | navigate: Inventory Ageing; use existing report filters and Generate Report |
| 3215 | Take me to Stock Valuation | navigate: Stock Valuation |
| 3216 | Could you open Stock Valuation? | navigate: Stock Valuation |
| 3217 | Where is Stock Valuation? | chat: exact configured menu path for Stock Valuation |
| 3218 | What is Stock Valuation? | chat: configured purpose of Stock Valuation |
| 3219 | Please navigate to Stock Valuation | navigate: Stock Valuation |
| 3220 | Show me where to find Stock Valuation | chat: configured menu path for Stock Valuation |
| 3221 | What filters are in Stock Valuation? | chat: configured report filters for Stock Valuation |
| 3222 | Show the Stock Valuation report | navigate: Stock Valuation; use existing report filters and Generate Report |
| 3223 | Take me to WIP Stock | navigate: WIP Stock |
| 3224 | Could you open WIP Stock? | navigate: WIP Stock |
| 3225 | Where is WIP Stock? | chat: exact configured menu path for WIP Stock |
| 3226 | What is WIP Stock? | chat: configured purpose of WIP Stock |
| 3227 | Please navigate to WIP Stock | navigate: WIP Stock |
| 3228 | Show me where to find WIP Stock | chat: configured menu path for WIP Stock |
| 3229 | What filters are in WIP Stock? | chat: configured report filters for WIP Stock |
| 3230 | Show the WIP Stock report | navigate: WIP Stock; use existing report filters and Generate Report |
| 3231 | Take me to Work-Order-Wise Order | navigate: Work-Order-Wise Order |
| 3232 | Could you open Work-Order-Wise Order? | navigate: Work-Order-Wise Order |
| 3233 | Where is Work-Order-Wise Order? | chat: exact configured menu path for Work-Order-Wise Order |
| 3234 | What is Work-Order-Wise Order? | chat: configured purpose of Work-Order-Wise Order |
| 3235 | Please navigate to Work-Order-Wise Order | navigate: Work-Order-Wise Order |
| 3236 | Show me where to find Work-Order-Wise Order | chat: configured menu path for Work-Order-Wise Order |
| 3237 | What filters are in Work-Order-Wise Order? | chat: configured report filters for Work-Order-Wise Order |
| 3238 | Show the Work-Order-Wise Order report | navigate: Work-Order-Wise Order; use existing report filters and Generate Report |
| 3239 | Take me to Work Order Status | navigate: Work Order Status |
| 3240 | Could you open Work Order Status? | navigate: Work Order Status |
| 3241 | Where is Work Order Status? | chat: exact configured menu path for Work Order Status |
| 3242 | What is Work Order Status? | chat: configured purpose of Work Order Status |
| 3243 | Please navigate to Work Order Status | navigate: Work Order Status |
| 3244 | Show me where to find Work Order Status | chat: configured menu path for Work Order Status |
| 3245 | What filters are in Work Order Status? | chat: configured report filters for Work Order Status |
| 3246 | Show the Work Order Status report | navigate: Work Order Status; use existing report filters and Generate Report |
| 3247 | Take me to Daily Production Report | navigate: Daily Production Report |
| 3248 | Could you open Daily Production Report? | navigate: Daily Production Report |
| 3249 | Where is Daily Production Report? | chat: exact configured menu path for Daily Production Report |
| 3250 | What is Daily Production Report? | chat: configured purpose of Daily Production Report |
| 3251 | Please navigate to Daily Production Report | navigate: Daily Production Report |
| 3252 | Show me where to find Daily Production Report | chat: configured menu path for Daily Production Report |
| 3253 | What filters are in Daily Production Report? | chat: configured report filters for Daily Production Report |
| 3254 | Show the Daily Production Report report | navigate: Daily Production Report; use existing report filters and Generate Report |
| 3255 | Take me to Excess Consumption Register | navigate: Excess Consumption Register |
| 3256 | Could you open Excess Consumption Register? | navigate: Excess Consumption Register |
| 3257 | Where is Excess Consumption Register? | chat: exact configured menu path for Excess Consumption Register |
| 3258 | What is Excess Consumption Register? | chat: configured purpose of Excess Consumption Register |
| 3259 | Please navigate to Excess Consumption Register | navigate: Excess Consumption Register |
| 3260 | Show me where to find Excess Consumption Register | chat: configured menu path for Excess Consumption Register |
| 3261 | What filters are in Excess Consumption Register? | chat: configured report filters for Excess Consumption Register |
| 3262 | Show the Excess Consumption Register report | navigate: Excess Consumption Register; use existing report filters and Generate Report |
| 3263 | Take me to Short Consumption Register | navigate: Short Consumption Register |
| 3264 | Could you open Short Consumption Register? | navigate: Short Consumption Register |
| 3265 | Where is Short Consumption Register? | chat: exact configured menu path for Short Consumption Register |
| 3266 | What is Short Consumption Register? | chat: configured purpose of Short Consumption Register |
| 3267 | Please navigate to Short Consumption Register | navigate: Short Consumption Register |
| 3268 | Show me where to find Short Consumption Register | chat: configured menu path for Short Consumption Register |
| 3269 | What filters are in Short Consumption Register? | chat: configured report filters for Short Consumption Register |
| 3270 | Show the Short Consumption Register report | navigate: Short Consumption Register; use existing report filters and Generate Report |
| 3271 | Take me to Consumption Against WO | navigate: Consumption Against WO |
| 3272 | Could you open Consumption Against WO? | navigate: Consumption Against WO |
| 3273 | Where is Consumption Against WO? | chat: exact configured menu path for Consumption Against WO |
| 3274 | What is Consumption Against WO? | chat: configured purpose of Consumption Against WO |
| 3275 | Please navigate to Consumption Against WO | navigate: Consumption Against WO |
| 3276 | Show me where to find Consumption Against WO | chat: configured menu path for Consumption Against WO |
| 3277 | What filters are in Consumption Against WO? | chat: configured report filters for Consumption Against WO |
| 3278 | Show the Consumption Against WO report | navigate: Consumption Against WO; use existing report filters and Generate Report |
| 3279 | Take me to Enquiry Mail | navigate: Enquiry Mail |
| 3280 | Could you open Enquiry Mail? | navigate: Enquiry Mail |
| 3281 | Where is Enquiry Mail? | chat: exact configured menu path for Enquiry Mail |
| 3282 | What is Enquiry Mail? | chat: configured purpose of Enquiry Mail |
| 3283 | Please navigate to Enquiry Mail | navigate: Enquiry Mail |
| 3284 | Show me where to find Enquiry Mail | chat: configured menu path for Enquiry Mail |
| 3285 | Take me to Follow-up | navigate: Follow-up |
| 3286 | Could you open Follow-up? | navigate: Follow-up |
| 3287 | Where is Follow-up? | chat: exact configured menu path for Follow-up |
| 3288 | What is Follow-up? | chat: configured purpose of Follow-up |
| 3289 | Please navigate to Follow-up | navigate: Follow-up |
| 3290 | Show me where to find Follow-up | chat: configured menu path for Follow-up |
| 3291 | Take me to Reorder Planning | navigate: Reorder Planning |
| 3292 | Could you open Reorder Planning? | navigate: Reorder Planning |
| 3293 | Where is Reorder Planning? | chat: exact configured menu path for Reorder Planning |
| 3294 | What is Reorder Planning? | chat: configured purpose of Reorder Planning |
| 3295 | Please navigate to Reorder Planning | navigate: Reorder Planning |
| 3296 | Show me where to find Reorder Planning | chat: configured menu path for Reorder Planning |
| 3297 | Take me to Receivables Ageing | navigate: Receivables Ageing |
| 3298 | Could you open Receivables Ageing? | navigate: Receivables Ageing |
| 3299 | Where is Receivables Ageing? | chat: exact configured menu path for Receivables Ageing |
| 3300 | What is Receivables Ageing? | chat: configured purpose of Receivables Ageing |
| 3301 | Please navigate to Receivables Ageing | navigate: Receivables Ageing |
| 3302 | Show me where to find Receivables Ageing | chat: configured menu path for Receivables Ageing |
| 3303 | Take me to Collection Follow-ups | navigate: Collection Follow-ups |
| 3304 | Could you open Collection Follow-ups? | navigate: Collection Follow-ups |
| 3305 | Where is Collection Follow-ups? | chat: exact configured menu path for Collection Follow-ups |
| 3306 | What is Collection Follow-ups? | chat: configured purpose of Collection Follow-ups |
| 3307 | Please navigate to Collection Follow-ups | navigate: Collection Follow-ups |
| 3308 | Show me where to find Collection Follow-ups | chat: configured menu path for Collection Follow-ups |
| 3309 | Take me to Customer Statements | navigate: Customer Statements |
| 3310 | Could you open Customer Statements? | navigate: Customer Statements |
| 3311 | Where is Customer Statements? | chat: exact configured menu path for Customer Statements |
| 3312 | What is Customer Statements? | chat: configured purpose of Customer Statements |
| 3313 | Please navigate to Customer Statements | navigate: Customer Statements |
| 3314 | Show me where to find Customer Statements | chat: configured menu path for Customer Statements |
| 3315 | Take me to User Roles | navigate: User Roles |
| 3316 | Could you open User Roles? | navigate: User Roles |
| 3317 | Where is User Roles? | chat: exact configured menu path for User Roles |
| 3318 | What is User Roles? | chat: configured purpose of User Roles |
| 3319 | Please navigate to User Roles | navigate: User Roles |
| 3320 | Show me where to find User Roles | chat: configured menu path for User Roles |
| 3321 | Take me to Modules | navigate: Modules |
| 3322 | Could you open Modules? | navigate: Modules |
| 3323 | Where is Modules? | chat: exact configured menu path for Modules |
| 3324 | What is Modules? | chat: configured purpose of Modules |
| 3325 | Please navigate to Modules | navigate: Modules |
| 3326 | Show me where to find Modules | chat: configured menu path for Modules |
| 3327 | Take me to Masters | navigate: Masters |
| 3328 | Could you open Masters? | navigate: Masters |
| 3329 | Where is Masters? | chat: exact configured menu path for Masters |
| 3330 | What is Masters? | chat: configured purpose of Masters |
| 3331 | Please navigate to Masters | navigate: Masters |
| 3332 | Show me where to find Masters | chat: configured menu path for Masters |
| 3333 | Take me to Transactions | navigate: Transactions |
| 3334 | Could you open Transactions? | navigate: Transactions |
| 3335 | Where is Transactions? | chat: exact configured menu path for Transactions |
| 3336 | What is Transactions? | chat: configured purpose of Transactions |
| 3337 | Please navigate to Transactions | navigate: Transactions |
| 3338 | Show me where to find Transactions | chat: configured menu path for Transactions |
| 3339 | Take me to Reports | navigate: Reports |
| 3340 | Could you open Reports? | navigate: Reports |
| 3341 | Where is Reports? | chat: exact configured menu path for Reports |
| 3342 | What is Reports? | chat: configured purpose of Reports |
| 3343 | Please navigate to Reports | navigate: Reports |
| 3344 | Show me where to find Reports | chat: configured menu path for Reports |
| 3345 | Take me to Menu | navigate: Menu |
| 3346 | Could you open Menu? | navigate: Menu |
| 3347 | Where is Menu? | chat: exact configured menu path for Menu |
| 3348 | What is Menu? | chat: configured purpose of Menu |
| 3349 | Please navigate to Menu | navigate: Menu |
| 3350 | Show me where to find Menu | chat: configured menu path for Menu |
| 3351 | Take me to Database Backup | navigate: Database Backup |
| 3352 | Could you open Database Backup? | navigate: Database Backup |
| 3353 | Where is Database Backup? | chat: exact configured menu path for Database Backup |
| 3354 | What is Database Backup? | chat: configured purpose of Database Backup |
| 3355 | Please navigate to Database Backup | navigate: Database Backup |
| 3356 | Show me where to find Database Backup | chat: configured menu path for Database Backup |
| 3357 | Take me to Users | navigate: Users |
| 3358 | Could you open Users? | navigate: Users |
| 3359 | Where is Users? | chat: exact configured menu path for Users |
| 3360 | What is Users? | chat: configured purpose of Users |
| 3361 | Please navigate to Users | navigate: Users |
| 3362 | Show me where to find Users | chat: configured menu path for Users |
| 3363 | Take me to Workflow Guide | navigate: Workflow Guide |
| 3364 | Could you open Workflow Guide? | navigate: Workflow Guide |
| 3365 | Where is Workflow Guide? | chat: exact configured menu path for Workflow Guide |
| 3366 | What is Workflow Guide? | chat: configured purpose of Workflow Guide |
| 3367 | Please navigate to Workflow Guide | navigate: Workflow Guide |
| 3368 | Show me where to find Workflow Guide | chat: configured menu path for Workflow Guide |
| 3369 | Take me to Settings | navigate: Settings |
| 3370 | Could you open Settings? | navigate: Settings |
| 3371 | Where is Settings? | chat: exact configured menu path for Settings |
| 3372 | What is Settings? | chat: configured purpose of Settings |
| 3373 | Please navigate to Settings | navigate: Settings |
| 3374 | Show me where to find Settings | chat: configured menu path for Settings |
| 3375 | Take me to Change Password | navigate: Change Password |
| 3376 | Could you open Change Password? | navigate: Change Password |
| 3377 | Where is Change Password? | chat: exact configured menu path for Change Password |
| 3378 | What is Change Password? | chat: configured purpose of Change Password |
| 3379 | Please navigate to Change Password | navigate: Change Password |
| 3380 | Show me where to find Change Password | chat: configured menu path for Change Password |
| 3381 | Take me to Admin Control | navigate: Admin Control |
| 3382 | Could you open Admin Control? | navigate: Admin Control |
| 3383 | Where is Admin Control? | chat: exact configured menu path for Admin Control |
| 3384 | What is Admin Control? | chat: configured purpose of Admin Control |
| 3385 | Please navigate to Admin Control | navigate: Admin Control |
| 3386 | Show me where to find Admin Control | chat: configured menu path for Admin Control |
