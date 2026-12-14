# DFAB OneERP FR62 — Assistant question bank

Generated from the actual ERP menu and command definitions: **187 configured destinations, 30 menu groups, 2616 question examples.**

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
| 76 | Open Products | expand menu Masters/Products |
| 77 | Close Products | collapse menu Masters/Products |
| 78 | Open Accounts | expand menu Masters/Accounts |
| 79 | Close Accounts | collapse menu Masters/Accounts |
| 80 | Open Production Masters | expand menu Masters/Production Masters |
| 81 | Close Production Masters | collapse menu Masters/Production Masters |
| 82 | Open Other Masters | expand menu Masters/Other Masters |
| 83 | Close Other Masters | collapse menu Masters/Other Masters |
| 84 | Open Masters | expand menu Masters |
| 85 | Close Masters | collapse menu Masters |
| 86 | Open Purchase | expand menu Transactions/Purchase |
| 87 | Close Purchase | collapse menu Transactions/Purchase |
| 88 | Open Marketing | expand menu Transactions/Marketing |
| 89 | Close Marketing | collapse menu Transactions/Marketing |
| 90 | Open Sales | expand menu Transactions/Sales |
| 91 | Close Sales | collapse menu Transactions/Sales |
| 92 | Open Stores | expand menu Transactions/Stores |
| 93 | Close Stores | collapse menu Transactions/Stores |
| 94 | Open Quality Control | expand menu Transactions/Quality Control |
| 95 | Close Quality Control | collapse menu Transactions/Quality Control |
| 96 | Open Production Transactions | expand menu Transactions/Production Transactions |
| 97 | Close Production Transactions | collapse menu Transactions/Production Transactions |
| 98 | Open Approvals | expand menu Transactions/Approvals |
| 99 | Close Approvals | collapse menu Transactions/Approvals |
| 100 | Open Payments | expand menu Transactions/Payments |
| 101 | Close Payments | collapse menu Transactions/Payments |
| 102 | Open Planning | expand menu Transactions/Planning |
| 103 | Close Planning | collapse menu Transactions/Planning |
| 104 | Open Warehouse & QC | expand menu Transactions/Warehouse & QC |
| 105 | Close Warehouse & QC | collapse menu Transactions/Warehouse & QC |
| 106 | Open Additional Operations | expand menu Transactions/Additional Operations |
| 107 | Close Additional Operations | collapse menu Transactions/Additional Operations |
| 108 | Open Transactions | expand menu Transactions |
| 109 | Close Transactions | collapse menu Transactions |
| 110 | Open Stores Reports | expand menu Reports/Stores Reports |
| 111 | Close Stores Reports | collapse menu Reports/Stores Reports |
| 112 | Open Master Reports | expand menu Reports/Master Reports |
| 113 | Close Master Reports | collapse menu Reports/Master Reports |
| 114 | Open Purchase Reports | expand menu Reports/Purchase Reports |
| 115 | Close Purchase Reports | collapse menu Reports/Purchase Reports |
| 116 | Open Sales Reports | expand menu Reports/Sales Reports |
| 117 | Close Sales Reports | collapse menu Reports/Sales Reports |
| 118 | Open Production Reports | expand menu Reports/Production Reports |
| 119 | Close Production Reports | collapse menu Reports/Production Reports |
| 120 | Open Quality Reports | expand menu Reports/Quality Reports |
| 121 | Close Quality Reports | collapse menu Reports/Quality Reports |
| 122 | Open i-MANTRA Control Reports | expand menu Reports/i-MANTRA Control Reports |
| 123 | Close i-MANTRA Control Reports | collapse menu Reports/i-MANTRA Control Reports |
| 124 | Open Reports | expand menu Reports |
| 125 | Close Reports | collapse menu Reports |
| 126 | Open Features | expand menu Features |
| 127 | Close Features | collapse menu Features |
| 128 | Open ERP Extensions | expand menu ERP Extensions |
| 129 | Close ERP Extensions | collapse menu ERP Extensions |
| 130 | Open Application | expand menu System/Application |
| 131 | Close Application | collapse menu System/Application |
| 132 | Open User Administration | expand menu System/User Administration |
| 133 | Close User Administration | collapse menu System/User Administration |
| 134 | Open System | expand menu System |
| 135 | Close System | collapse menu System |
| 136 | Take me to Home | navigate: Home |
| 137 | Could you open Home? | navigate: Home |
| 138 | Where is Home? | chat: exact configured menu path for Home |
| 139 | What is Home? | chat: configured purpose of Home |
| 140 | Take me to Sales Enquiries | navigate: Sales Enquiries |
| 141 | Could you open Sales Enquiries? | navigate: Sales Enquiries |
| 142 | Where is Sales Enquiries? | chat: exact configured menu path for Sales Enquiries |
| 143 | What is Sales Enquiries? | chat: configured purpose of Sales Enquiries |
| 144 | How many Sales Enquiries today? | count: Sales Enquiries; date today; use live rows |
| 145 | How many Sales Enquiries yesterday? | count: Sales Enquiries; date yesterday; use live rows |
| 146 | How many Sales Enquiries this month? | count: Sales Enquiries; date this month; use live rows |
| 147 | How many Sales Enquiries last month? | count: Sales Enquiries; date last month; use live rows |
| 148 | Show me Sales Enquiries today? | list: Sales Enquiries; date today; use live rows |
| 149 | Show me Sales Enquiries yesterday? | list: Sales Enquiries; date yesterday; use live rows |
| 150 | Show me Sales Enquiries this month? | list: Sales Enquiries; date this month; use live rows |
| 151 | Show me Sales Enquiries last month? | list: Sales Enquiries; date last month; use live rows |
| 152 | Are there any new Sales Enquiries today? | list: Sales Enquiries; date today; use live rows |
| 153 | Are there any new Sales Enquiries yesterday? | list: Sales Enquiries; date yesterday; use live rows |
| 154 | Are there any new Sales Enquiries this month? | list: Sales Enquiries; date this month; use live rows |
| 155 | Are there any new Sales Enquiries last month? | list: Sales Enquiries; date last month; use live rows |
| 156 | Show pending Sales Enquiries | list: Sales Enquiries; pending status |
| 157 | List all Sales Enquiries | list: Sales Enquiries; all saved dates |
| 158 | What is the total amount of Sales Enquiries this month? | total: Sales Enquiries; only verified amounts, if available |
| 159 | Find records for ABB in Sales Enquiries | search/list: Sales Enquiries; exact supplied party filter |
| 160 | Where do I enter a new Sales Enquiries? | chat: offer entry for Sales Enquiries; require existing create permission |
| 161 | How do I create Sales Enquiries? | chat: guide the existing form and validation |
| 162 | Prepare a new Sales Enquiries form | draft: open an unsaved authorized form; no guessed values |
| 163 | What fields are in Sales Enquiries? | chat: configured fields for Sales Enquiries |
| 164 | What tabs are in Sales Enquiries? | chat: configured sections for Sales Enquiries |
| 165 | What comes next after Sales Enquiries? | chat: configured next stages, subject to verified status |
| 166 | Take me to Sales Quotations | navigate: Sales Quotations |
| 167 | Could you open Sales Quotations? | navigate: Sales Quotations |
| 168 | Where is Sales Quotations? | chat: exact configured menu path for Sales Quotations |
| 169 | What is Sales Quotations? | chat: configured purpose of Sales Quotations |
| 170 | How many Sales Quotations today? | count: Sales Quotations; date today; use live rows |
| 171 | How many Sales Quotations yesterday? | count: Sales Quotations; date yesterday; use live rows |
| 172 | How many Sales Quotations this month? | count: Sales Quotations; date this month; use live rows |
| 173 | How many Sales Quotations last month? | count: Sales Quotations; date last month; use live rows |
| 174 | Show me Sales Quotations today? | list: Sales Quotations; date today; use live rows |
| 175 | Show me Sales Quotations yesterday? | list: Sales Quotations; date yesterday; use live rows |
| 176 | Show me Sales Quotations this month? | list: Sales Quotations; date this month; use live rows |
| 177 | Show me Sales Quotations last month? | list: Sales Quotations; date last month; use live rows |
| 178 | Are there any new Sales Quotations today? | list: Sales Quotations; date today; use live rows |
| 179 | Are there any new Sales Quotations yesterday? | list: Sales Quotations; date yesterday; use live rows |
| 180 | Are there any new Sales Quotations this month? | list: Sales Quotations; date this month; use live rows |
| 181 | Are there any new Sales Quotations last month? | list: Sales Quotations; date last month; use live rows |
| 182 | Show pending Sales Quotations | list: Sales Quotations; pending status |
| 183 | List all Sales Quotations | list: Sales Quotations; all saved dates |
| 184 | What is the total amount of Sales Quotations this month? | total: Sales Quotations; only verified amounts, if available |
| 185 | Find records for ABB in Sales Quotations | search/list: Sales Quotations; exact supplied party filter |
| 186 | Where do I enter a new Sales Quotations? | chat: offer entry for Sales Quotations; require existing create permission |
| 187 | How do I create Sales Quotations? | chat: guide the existing form and validation |
| 188 | Prepare a new Sales Quotations form | draft: open an unsaved authorized form; no guessed values |
| 189 | What fields are in Sales Quotations? | chat: configured fields for Sales Quotations |
| 190 | What tabs are in Sales Quotations? | chat: configured sections for Sales Quotations |
| 191 | What can I fetch into Sales Quotations? | chat: configured Fetch sources for Sales Quotations |
| 192 | What comes next after Sales Quotations? | chat: configured next stages, subject to verified status |
| 193 | Take me to Sales Orders | navigate: Sales Orders |
| 194 | Could you open Sales Orders? | navigate: Sales Orders |
| 195 | Where is Sales Orders? | chat: exact configured menu path for Sales Orders |
| 196 | What is Sales Orders? | chat: configured purpose of Sales Orders |
| 197 | How many Sales Orders today? | count: Sales Orders; date today; use live rows |
| 198 | How many Sales Orders yesterday? | count: Sales Orders; date yesterday; use live rows |
| 199 | How many Sales Orders this month? | count: Sales Orders; date this month; use live rows |
| 200 | How many Sales Orders last month? | count: Sales Orders; date last month; use live rows |
| 201 | Show me Sales Orders today? | list: Sales Orders; date today; use live rows |
| 202 | Show me Sales Orders yesterday? | list: Sales Orders; date yesterday; use live rows |
| 203 | Show me Sales Orders this month? | list: Sales Orders; date this month; use live rows |
| 204 | Show me Sales Orders last month? | list: Sales Orders; date last month; use live rows |
| 205 | Are there any new Sales Orders today? | list: Sales Orders; date today; use live rows |
| 206 | Are there any new Sales Orders yesterday? | list: Sales Orders; date yesterday; use live rows |
| 207 | Are there any new Sales Orders this month? | list: Sales Orders; date this month; use live rows |
| 208 | Are there any new Sales Orders last month? | list: Sales Orders; date last month; use live rows |
| 209 | Show pending Sales Orders | list: Sales Orders; pending status |
| 210 | List all Sales Orders | list: Sales Orders; all saved dates |
| 211 | What is the total amount of Sales Orders this month? | total: Sales Orders; only verified amounts, if available |
| 212 | Find records for ABB in Sales Orders | search/list: Sales Orders; exact supplied party filter |
| 213 | Where do I enter a new Sales Orders? | chat: offer entry for Sales Orders; require existing create permission |
| 214 | How do I create Sales Orders? | chat: guide the existing form and validation |
| 215 | Prepare a new Sales Orders form | draft: open an unsaved authorized form; no guessed values |
| 216 | What fields are in Sales Orders? | chat: configured fields for Sales Orders |
| 217 | What tabs are in Sales Orders? | chat: configured sections for Sales Orders |
| 218 | What can I fetch into Sales Orders? | chat: configured Fetch sources for Sales Orders |
| 219 | What comes next after Sales Orders? | chat: configured next stages, subject to verified status |
| 220 | Take me to Purchase Orders | navigate: Purchase Orders |
| 221 | Could you open Purchase Orders? | navigate: Purchase Orders |
| 222 | Where is Purchase Orders? | chat: exact configured menu path for Purchase Orders |
| 223 | What is Purchase Orders? | chat: configured purpose of Purchase Orders |
| 224 | How many Purchase Orders today? | count: Purchase Orders; date today; use live rows |
| 225 | How many Purchase Orders yesterday? | count: Purchase Orders; date yesterday; use live rows |
| 226 | How many Purchase Orders this month? | count: Purchase Orders; date this month; use live rows |
| 227 | How many Purchase Orders last month? | count: Purchase Orders; date last month; use live rows |
| 228 | Show me Purchase Orders today? | list: Purchase Orders; date today; use live rows |
| 229 | Show me Purchase Orders yesterday? | list: Purchase Orders; date yesterday; use live rows |
| 230 | Show me Purchase Orders this month? | list: Purchase Orders; date this month; use live rows |
| 231 | Show me Purchase Orders last month? | list: Purchase Orders; date last month; use live rows |
| 232 | Are there any new Purchase Orders today? | list: Purchase Orders; date today; use live rows |
| 233 | Are there any new Purchase Orders yesterday? | list: Purchase Orders; date yesterday; use live rows |
| 234 | Are there any new Purchase Orders this month? | list: Purchase Orders; date this month; use live rows |
| 235 | Are there any new Purchase Orders last month? | list: Purchase Orders; date last month; use live rows |
| 236 | Show pending Purchase Orders | list: Purchase Orders; pending status |
| 237 | List all Purchase Orders | list: Purchase Orders; all saved dates |
| 238 | What is the total amount of Purchase Orders this month? | total: Purchase Orders; only verified amounts, if available |
| 239 | Find records for ABB in Purchase Orders | search/list: Purchase Orders; exact supplied party filter |
| 240 | Where do I enter a new Purchase Orders? | chat: offer entry for Purchase Orders; require existing create permission |
| 241 | How do I create Purchase Orders? | chat: guide the existing form and validation |
| 242 | Prepare a new Purchase Orders form | draft: open an unsaved authorized form; no guessed values |
| 243 | What fields are in Purchase Orders? | chat: configured fields for Purchase Orders |
| 244 | What tabs are in Purchase Orders? | chat: configured sections for Purchase Orders |
| 245 | What can I fetch into Purchase Orders? | chat: configured Fetch sources for Purchase Orders |
| 246 | What comes next after Purchase Orders? | chat: configured next stages, subject to verified status |
| 247 | Take me to GRN | navigate: GRN |
| 248 | Could you open GRN? | navigate: GRN |
| 249 | Where is GRN? | chat: exact configured menu path for GRN |
| 250 | What is GRN? | chat: configured purpose of GRN |
| 251 | How many GRN today? | count: GRN; date today; use live rows |
| 252 | How many GRN yesterday? | count: GRN; date yesterday; use live rows |
| 253 | How many GRN this month? | count: GRN; date this month; use live rows |
| 254 | How many GRN last month? | count: GRN; date last month; use live rows |
| 255 | Show me GRN today? | list: GRN; date today; use live rows |
| 256 | Show me GRN yesterday? | list: GRN; date yesterday; use live rows |
| 257 | Show me GRN this month? | list: GRN; date this month; use live rows |
| 258 | Show me GRN last month? | list: GRN; date last month; use live rows |
| 259 | Are there any new GRN today? | list: GRN; date today; use live rows |
| 260 | Are there any new GRN yesterday? | list: GRN; date yesterday; use live rows |
| 261 | Are there any new GRN this month? | list: GRN; date this month; use live rows |
| 262 | Are there any new GRN last month? | list: GRN; date last month; use live rows |
| 263 | Show pending GRN | list: GRN; pending status |
| 264 | List all GRN | list: GRN; all saved dates |
| 265 | What is the total amount of GRN this month? | total: GRN; only verified amounts, if available |
| 266 | Find records for ABB in GRN | search/list: GRN; exact supplied party filter |
| 267 | Where do I enter a new GRN? | chat: offer entry for GRN; require existing create permission |
| 268 | How do I create GRN? | chat: guide the existing form and validation |
| 269 | Prepare a new GRN form | draft: open an unsaved authorized form; no guessed values |
| 270 | What fields are in GRN? | chat: configured fields for GRN |
| 271 | What tabs are in GRN? | chat: configured sections for GRN |
| 272 | What can I fetch into GRN? | chat: configured Fetch sources for GRN |
| 273 | What comes next after GRN? | chat: configured next stages, subject to verified status |
| 274 | Take me to Work Order | navigate: Work Order |
| 275 | Could you open Work Order? | navigate: Work Order |
| 276 | Where is Work Order? | chat: exact configured menu path for Work Order |
| 277 | What is Work Order? | chat: configured purpose of Work Order |
| 278 | How many Work Order today? | count: Work Order; date today; use live rows |
| 279 | How many Work Order yesterday? | count: Work Order; date yesterday; use live rows |
| 280 | How many Work Order this month? | count: Work Order; date this month; use live rows |
| 281 | How many Work Order last month? | count: Work Order; date last month; use live rows |
| 282 | Show me Work Order today? | list: Work Order; date today; use live rows |
| 283 | Show me Work Order yesterday? | list: Work Order; date yesterday; use live rows |
| 284 | Show me Work Order this month? | list: Work Order; date this month; use live rows |
| 285 | Show me Work Order last month? | list: Work Order; date last month; use live rows |
| 286 | Are there any new Work Order today? | list: Work Order; date today; use live rows |
| 287 | Are there any new Work Order yesterday? | list: Work Order; date yesterday; use live rows |
| 288 | Are there any new Work Order this month? | list: Work Order; date this month; use live rows |
| 289 | Are there any new Work Order last month? | list: Work Order; date last month; use live rows |
| 290 | Show pending Work Order | list: Work Order; pending status |
| 291 | List all Work Order | list: Work Order; all saved dates |
| 292 | What is the total amount of Work Order this month? | total: Work Order; only verified amounts, if available |
| 293 | Find records for ABB in Work Order | search/list: Work Order; exact supplied party filter |
| 294 | Where do I enter a new Work Order? | chat: offer entry for Work Order; require existing create permission |
| 295 | How do I create Work Order? | chat: guide the existing form and validation |
| 296 | Prepare a new Work Order form | draft: open an unsaved authorized form; no guessed values |
| 297 | What fields are in Work Order? | chat: configured fields for Work Order |
| 298 | What tabs are in Work Order? | chat: configured sections for Work Order |
| 299 | What can I fetch into Work Order? | chat: configured Fetch sources for Work Order |
| 300 | What comes next after Work Order? | chat: configured next stages, subject to verified status |
| 301 | Take me to Pending Approvals | navigate: Pending Approvals |
| 302 | Could you open Pending Approvals? | navigate: Pending Approvals |
| 303 | Where is Pending Approvals? | chat: exact configured menu path for Pending Approvals |
| 304 | What is Pending Approvals? | chat: configured purpose of Pending Approvals |
| 305 | How many Pending Approvals today? | count: Pending Approvals; date today; use live rows |
| 306 | How many Pending Approvals yesterday? | count: Pending Approvals; date yesterday; use live rows |
| 307 | How many Pending Approvals this month? | count: Pending Approvals; date this month; use live rows |
| 308 | How many Pending Approvals last month? | count: Pending Approvals; date last month; use live rows |
| 309 | Show me Pending Approvals today? | list: Pending Approvals; date today; use live rows |
| 310 | Show me Pending Approvals yesterday? | list: Pending Approvals; date yesterday; use live rows |
| 311 | Show me Pending Approvals this month? | list: Pending Approvals; date this month; use live rows |
| 312 | Show me Pending Approvals last month? | list: Pending Approvals; date last month; use live rows |
| 313 | Are there any new Pending Approvals today? | list: Pending Approvals; date today; use live rows |
| 314 | Are there any new Pending Approvals yesterday? | list: Pending Approvals; date yesterday; use live rows |
| 315 | Are there any new Pending Approvals this month? | list: Pending Approvals; date this month; use live rows |
| 316 | Are there any new Pending Approvals last month? | list: Pending Approvals; date last month; use live rows |
| 317 | Show pending Pending Approvals | list: Pending Approvals; pending status |
| 318 | List all Pending Approvals | list: Pending Approvals; all saved dates |
| 319 | What is the total amount of Pending Approvals this month? | total: Pending Approvals; only verified amounts, if available |
| 320 | Find records for ABB in Pending Approvals | search/list: Pending Approvals; exact supplied party filter |
| 321 | Take me to Sales Invoice | navigate: Sales Invoice |
| 322 | Could you open Sales Invoice? | navigate: Sales Invoice |
| 323 | Where is Sales Invoice? | chat: exact configured menu path for Sales Invoice |
| 324 | What is Sales Invoice? | chat: configured purpose of Sales Invoice |
| 325 | How many Sales Invoice today? | count: Sales Invoice; date today; use live rows |
| 326 | How many Sales Invoice yesterday? | count: Sales Invoice; date yesterday; use live rows |
| 327 | How many Sales Invoice this month? | count: Sales Invoice; date this month; use live rows |
| 328 | How many Sales Invoice last month? | count: Sales Invoice; date last month; use live rows |
| 329 | Show me Sales Invoice today? | list: Sales Invoice; date today; use live rows |
| 330 | Show me Sales Invoice yesterday? | list: Sales Invoice; date yesterday; use live rows |
| 331 | Show me Sales Invoice this month? | list: Sales Invoice; date this month; use live rows |
| 332 | Show me Sales Invoice last month? | list: Sales Invoice; date last month; use live rows |
| 333 | Are there any new Sales Invoice today? | list: Sales Invoice; date today; use live rows |
| 334 | Are there any new Sales Invoice yesterday? | list: Sales Invoice; date yesterday; use live rows |
| 335 | Are there any new Sales Invoice this month? | list: Sales Invoice; date this month; use live rows |
| 336 | Are there any new Sales Invoice last month? | list: Sales Invoice; date last month; use live rows |
| 337 | Show pending Sales Invoice | list: Sales Invoice; pending status |
| 338 | List all Sales Invoice | list: Sales Invoice; all saved dates |
| 339 | What is the total amount of Sales Invoice this month? | total: Sales Invoice; only verified amounts, if available |
| 340 | Find records for ABB in Sales Invoice | search/list: Sales Invoice; exact supplied party filter |
| 341 | Where do I enter a new Sales Invoice? | chat: offer entry for Sales Invoice; require existing create permission |
| 342 | How do I create Sales Invoice? | chat: guide the existing form and validation |
| 343 | Prepare a new Sales Invoice form | draft: open an unsaved authorized form; no guessed values |
| 344 | What fields are in Sales Invoice? | chat: configured fields for Sales Invoice |
| 345 | What tabs are in Sales Invoice? | chat: configured sections for Sales Invoice |
| 346 | What can I fetch into Sales Invoice? | chat: configured Fetch sources for Sales Invoice |
| 347 | What comes next after Sales Invoice? | chat: configured next stages, subject to verified status |
| 348 | Take me to Customer Payments | navigate: Customer Payments |
| 349 | Could you open Customer Payments? | navigate: Customer Payments |
| 350 | Where is Customer Payments? | chat: exact configured menu path for Customer Payments |
| 351 | What is Customer Payments? | chat: configured purpose of Customer Payments |
| 352 | Take me to Products | navigate: Products |
| 353 | Could you open Products? | navigate: Products |
| 354 | Where is Products? | chat: exact configured menu path for Products |
| 355 | What is Products? | chat: configured purpose of Products |
| 356 | How many Products today? | count: Products; date today; use live rows |
| 357 | How many Products yesterday? | count: Products; date yesterday; use live rows |
| 358 | How many Products this month? | count: Products; date this month; use live rows |
| 359 | How many Products last month? | count: Products; date last month; use live rows |
| 360 | Show me Products today? | list: Products; date today; use live rows |
| 361 | Show me Products yesterday? | list: Products; date yesterday; use live rows |
| 362 | Show me Products this month? | list: Products; date this month; use live rows |
| 363 | Show me Products last month? | list: Products; date last month; use live rows |
| 364 | Are there any new Products today? | list: Products; date today; use live rows |
| 365 | Are there any new Products yesterday? | list: Products; date yesterday; use live rows |
| 366 | Are there any new Products this month? | list: Products; date this month; use live rows |
| 367 | Are there any new Products last month? | list: Products; date last month; use live rows |
| 368 | Show pending Products | list: Products; pending status |
| 369 | List all Products | list: Products; all saved dates |
| 370 | What is the total amount of Products this month? | total: Products; only verified amounts, if available |
| 371 | Find records for ABB in Products | search/list: Products; exact supplied party filter |
| 372 | Take me to Customers | navigate: Customers |
| 373 | Could you open Customers? | navigate: Customers |
| 374 | Where is Customers? | chat: exact configured menu path for Customers |
| 375 | What is Customers? | chat: configured purpose of Customers |
| 376 | How many Customers today? | count: Customers; date today; use live rows |
| 377 | How many Customers yesterday? | count: Customers; date yesterday; use live rows |
| 378 | How many Customers this month? | count: Customers; date this month; use live rows |
| 379 | How many Customers last month? | count: Customers; date last month; use live rows |
| 380 | Show me Customers today? | list: Customers; date today; use live rows |
| 381 | Show me Customers yesterday? | list: Customers; date yesterday; use live rows |
| 382 | Show me Customers this month? | list: Customers; date this month; use live rows |
| 383 | Show me Customers last month? | list: Customers; date last month; use live rows |
| 384 | Are there any new Customers today? | list: Customers; date today; use live rows |
| 385 | Are there any new Customers yesterday? | list: Customers; date yesterday; use live rows |
| 386 | Are there any new Customers this month? | list: Customers; date this month; use live rows |
| 387 | Are there any new Customers last month? | list: Customers; date last month; use live rows |
| 388 | Show pending Customers | list: Customers; pending status |
| 389 | List all Customers | list: Customers; all saved dates |
| 390 | What is the total amount of Customers this month? | total: Customers; only verified amounts, if available |
| 391 | Find records for ABB in Customers | search/list: Customers; exact supplied party filter |
| 392 | Take me to Vendors | navigate: Vendors |
| 393 | Could you open Vendors? | navigate: Vendors |
| 394 | Where is Vendors? | chat: exact configured menu path for Vendors |
| 395 | What is Vendors? | chat: configured purpose of Vendors |
| 396 | How many Vendors today? | count: Vendors; date today; use live rows |
| 397 | How many Vendors yesterday? | count: Vendors; date yesterday; use live rows |
| 398 | How many Vendors this month? | count: Vendors; date this month; use live rows |
| 399 | How many Vendors last month? | count: Vendors; date last month; use live rows |
| 400 | Show me Vendors today? | list: Vendors; date today; use live rows |
| 401 | Show me Vendors yesterday? | list: Vendors; date yesterday; use live rows |
| 402 | Show me Vendors this month? | list: Vendors; date this month; use live rows |
| 403 | Show me Vendors last month? | list: Vendors; date last month; use live rows |
| 404 | Are there any new Vendors today? | list: Vendors; date today; use live rows |
| 405 | Are there any new Vendors yesterday? | list: Vendors; date yesterday; use live rows |
| 406 | Are there any new Vendors this month? | list: Vendors; date this month; use live rows |
| 407 | Are there any new Vendors last month? | list: Vendors; date last month; use live rows |
| 408 | Show pending Vendors | list: Vendors; pending status |
| 409 | List all Vendors | list: Vendors; all saved dates |
| 410 | What is the total amount of Vendors this month? | total: Vendors; only verified amounts, if available |
| 411 | Find records for ABB in Vendors | search/list: Vendors; exact supplied party filter |
| 412 | Take me to Activity Log | navigate: Activity Log |
| 413 | Could you open Activity Log? | navigate: Activity Log |
| 414 | Where is Activity Log? | chat: exact configured menu path for Activity Log |
| 415 | What is Activity Log? | chat: configured purpose of Activity Log |
| 416 | Take me to HSN Master | navigate: HSN Master |
| 417 | Could you open HSN Master? | navigate: HSN Master |
| 418 | Where is HSN Master? | chat: exact configured menu path for HSN Master |
| 419 | What is HSN Master? | chat: configured purpose of HSN Master |
| 420 | How many HSN Master today? | count: HSN Master; date today; use live rows |
| 421 | How many HSN Master yesterday? | count: HSN Master; date yesterday; use live rows |
| 422 | How many HSN Master this month? | count: HSN Master; date this month; use live rows |
| 423 | How many HSN Master last month? | count: HSN Master; date last month; use live rows |
| 424 | Show me HSN Master today? | list: HSN Master; date today; use live rows |
| 425 | Show me HSN Master yesterday? | list: HSN Master; date yesterday; use live rows |
| 426 | Show me HSN Master this month? | list: HSN Master; date this month; use live rows |
| 427 | Show me HSN Master last month? | list: HSN Master; date last month; use live rows |
| 428 | Are there any new HSN Master today? | list: HSN Master; date today; use live rows |
| 429 | Are there any new HSN Master yesterday? | list: HSN Master; date yesterday; use live rows |
| 430 | Are there any new HSN Master this month? | list: HSN Master; date this month; use live rows |
| 431 | Are there any new HSN Master last month? | list: HSN Master; date last month; use live rows |
| 432 | Show pending HSN Master | list: HSN Master; pending status |
| 433 | List all HSN Master | list: HSN Master; all saved dates |
| 434 | What is the total amount of HSN Master this month? | total: HSN Master; only verified amounts, if available |
| 435 | Find records for ABB in HSN Master | search/list: HSN Master; exact supplied party filter |
| 436 | Take me to Groups | navigate: Groups |
| 437 | Could you open Groups? | navigate: Groups |
| 438 | Where is Groups? | chat: exact configured menu path for Groups |
| 439 | What is Groups? | chat: configured purpose of Groups |
| 440 | How many Groups today? | count: Groups; date today; use live rows |
| 441 | How many Groups yesterday? | count: Groups; date yesterday; use live rows |
| 442 | How many Groups this month? | count: Groups; date this month; use live rows |
| 443 | How many Groups last month? | count: Groups; date last month; use live rows |
| 444 | Show me Groups today? | list: Groups; date today; use live rows |
| 445 | Show me Groups yesterday? | list: Groups; date yesterday; use live rows |
| 446 | Show me Groups this month? | list: Groups; date this month; use live rows |
| 447 | Show me Groups last month? | list: Groups; date last month; use live rows |
| 448 | Are there any new Groups today? | list: Groups; date today; use live rows |
| 449 | Are there any new Groups yesterday? | list: Groups; date yesterday; use live rows |
| 450 | Are there any new Groups this month? | list: Groups; date this month; use live rows |
| 451 | Are there any new Groups last month? | list: Groups; date last month; use live rows |
| 452 | Show pending Groups | list: Groups; pending status |
| 453 | List all Groups | list: Groups; all saved dates |
| 454 | What is the total amount of Groups this month? | total: Groups; only verified amounts, if available |
| 455 | Find records for ABB in Groups | search/list: Groups; exact supplied party filter |
| 456 | Take me to UOM | navigate: UOM |
| 457 | Could you open UOM? | navigate: UOM |
| 458 | Where is UOM? | chat: exact configured menu path for UOM |
| 459 | What is UOM? | chat: configured purpose of UOM |
| 460 | How many UOM today? | count: UOM; date today; use live rows |
| 461 | How many UOM yesterday? | count: UOM; date yesterday; use live rows |
| 462 | How many UOM this month? | count: UOM; date this month; use live rows |
| 463 | How many UOM last month? | count: UOM; date last month; use live rows |
| 464 | Show me UOM today? | list: UOM; date today; use live rows |
| 465 | Show me UOM yesterday? | list: UOM; date yesterday; use live rows |
| 466 | Show me UOM this month? | list: UOM; date this month; use live rows |
| 467 | Show me UOM last month? | list: UOM; date last month; use live rows |
| 468 | Are there any new UOM today? | list: UOM; date today; use live rows |
| 469 | Are there any new UOM yesterday? | list: UOM; date yesterday; use live rows |
| 470 | Are there any new UOM this month? | list: UOM; date this month; use live rows |
| 471 | Are there any new UOM last month? | list: UOM; date last month; use live rows |
| 472 | Show pending UOM | list: UOM; pending status |
| 473 | List all UOM | list: UOM; all saved dates |
| 474 | What is the total amount of UOM this month? | total: UOM; only verified amounts, if available |
| 475 | Find records for ABB in UOM | search/list: UOM; exact supplied party filter |
| 476 | Take me to Seal Uploads | navigate: Seal Uploads |
| 477 | Could you open Seal Uploads? | navigate: Seal Uploads |
| 478 | Where is Seal Uploads? | chat: exact configured menu path for Seal Uploads |
| 479 | What is Seal Uploads? | chat: configured purpose of Seal Uploads |
| 480 | Take me to Production BOM | navigate: Production BOM |
| 481 | Could you open Production BOM? | navigate: Production BOM |
| 482 | Where is Production BOM? | chat: exact configured menu path for Production BOM |
| 483 | What is Production BOM? | chat: configured purpose of Production BOM |
| 484 | How many Production BOM today? | count: Production BOM; date today; use live rows |
| 485 | How many Production BOM yesterday? | count: Production BOM; date yesterday; use live rows |
| 486 | How many Production BOM this month? | count: Production BOM; date this month; use live rows |
| 487 | How many Production BOM last month? | count: Production BOM; date last month; use live rows |
| 488 | Show me Production BOM today? | list: Production BOM; date today; use live rows |
| 489 | Show me Production BOM yesterday? | list: Production BOM; date yesterday; use live rows |
| 490 | Show me Production BOM this month? | list: Production BOM; date this month; use live rows |
| 491 | Show me Production BOM last month? | list: Production BOM; date last month; use live rows |
| 492 | Are there any new Production BOM today? | list: Production BOM; date today; use live rows |
| 493 | Are there any new Production BOM yesterday? | list: Production BOM; date yesterday; use live rows |
| 494 | Are there any new Production BOM this month? | list: Production BOM; date this month; use live rows |
| 495 | Are there any new Production BOM last month? | list: Production BOM; date last month; use live rows |
| 496 | Show pending Production BOM | list: Production BOM; pending status |
| 497 | List all Production BOM | list: Production BOM; all saved dates |
| 498 | What is the total amount of Production BOM this month? | total: Production BOM; only verified amounts, if available |
| 499 | Find records for ABB in Production BOM | search/list: Production BOM; exact supplied party filter |
| 500 | Take me to Route Card | navigate: Route Card |
| 501 | Could you open Route Card? | navigate: Route Card |
| 502 | Where is Route Card? | chat: exact configured menu path for Route Card |
| 503 | What is Route Card? | chat: configured purpose of Route Card |
| 504 | How many Route Card today? | count: Route Card; date today; use live rows |
| 505 | How many Route Card yesterday? | count: Route Card; date yesterday; use live rows |
| 506 | How many Route Card this month? | count: Route Card; date this month; use live rows |
| 507 | How many Route Card last month? | count: Route Card; date last month; use live rows |
| 508 | Show me Route Card today? | list: Route Card; date today; use live rows |
| 509 | Show me Route Card yesterday? | list: Route Card; date yesterday; use live rows |
| 510 | Show me Route Card this month? | list: Route Card; date this month; use live rows |
| 511 | Show me Route Card last month? | list: Route Card; date last month; use live rows |
| 512 | Are there any new Route Card today? | list: Route Card; date today; use live rows |
| 513 | Are there any new Route Card yesterday? | list: Route Card; date yesterday; use live rows |
| 514 | Are there any new Route Card this month? | list: Route Card; date this month; use live rows |
| 515 | Are there any new Route Card last month? | list: Route Card; date last month; use live rows |
| 516 | Show pending Route Card | list: Route Card; pending status |
| 517 | List all Route Card | list: Route Card; all saved dates |
| 518 | What is the total amount of Route Card this month? | total: Route Card; only verified amounts, if available |
| 519 | Find records for ABB in Route Card | search/list: Route Card; exact supplied party filter |
| 520 | Take me to Types | navigate: Types |
| 521 | Could you open Types? | navigate: Types |
| 522 | Where is Types? | chat: exact configured menu path for Types |
| 523 | What is Types? | chat: configured purpose of Types |
| 524 | How many Types today? | count: Types; date today; use live rows |
| 525 | How many Types yesterday? | count: Types; date yesterday; use live rows |
| 526 | How many Types this month? | count: Types; date this month; use live rows |
| 527 | How many Types last month? | count: Types; date last month; use live rows |
| 528 | Show me Types today? | list: Types; date today; use live rows |
| 529 | Show me Types yesterday? | list: Types; date yesterday; use live rows |
| 530 | Show me Types this month? | list: Types; date this month; use live rows |
| 531 | Show me Types last month? | list: Types; date last month; use live rows |
| 532 | Are there any new Types today? | list: Types; date today; use live rows |
| 533 | Are there any new Types yesterday? | list: Types; date yesterday; use live rows |
| 534 | Are there any new Types this month? | list: Types; date this month; use live rows |
| 535 | Are there any new Types last month? | list: Types; date last month; use live rows |
| 536 | Show pending Types | list: Types; pending status |
| 537 | List all Types | list: Types; all saved dates |
| 538 | What is the total amount of Types this month? | total: Types; only verified amounts, if available |
| 539 | Find records for ABB in Types | search/list: Types; exact supplied party filter |
| 540 | Take me to Categories | navigate: Categories |
| 541 | Could you open Categories? | navigate: Categories |
| 542 | Where is Categories? | chat: exact configured menu path for Categories |
| 543 | What is Categories? | chat: configured purpose of Categories |
| 544 | How many Categories today? | count: Categories; date today; use live rows |
| 545 | How many Categories yesterday? | count: Categories; date yesterday; use live rows |
| 546 | How many Categories this month? | count: Categories; date this month; use live rows |
| 547 | How many Categories last month? | count: Categories; date last month; use live rows |
| 548 | Show me Categories today? | list: Categories; date today; use live rows |
| 549 | Show me Categories yesterday? | list: Categories; date yesterday; use live rows |
| 550 | Show me Categories this month? | list: Categories; date this month; use live rows |
| 551 | Show me Categories last month? | list: Categories; date last month; use live rows |
| 552 | Are there any new Categories today? | list: Categories; date today; use live rows |
| 553 | Are there any new Categories yesterday? | list: Categories; date yesterday; use live rows |
| 554 | Are there any new Categories this month? | list: Categories; date this month; use live rows |
| 555 | Are there any new Categories last month? | list: Categories; date last month; use live rows |
| 556 | Show pending Categories | list: Categories; pending status |
| 557 | List all Categories | list: Categories; all saved dates |
| 558 | What is the total amount of Categories this month? | total: Categories; only verified amounts, if available |
| 559 | Find records for ABB in Categories | search/list: Categories; exact supplied party filter |
| 560 | Take me to Prospects | navigate: Prospects |
| 561 | Could you open Prospects? | navigate: Prospects |
| 562 | Where is Prospects? | chat: exact configured menu path for Prospects |
| 563 | What is Prospects? | chat: configured purpose of Prospects |
| 564 | How many Prospects today? | count: Prospects; date today; use live rows |
| 565 | How many Prospects yesterday? | count: Prospects; date yesterday; use live rows |
| 566 | How many Prospects this month? | count: Prospects; date this month; use live rows |
| 567 | How many Prospects last month? | count: Prospects; date last month; use live rows |
| 568 | Show me Prospects today? | list: Prospects; date today; use live rows |
| 569 | Show me Prospects yesterday? | list: Prospects; date yesterday; use live rows |
| 570 | Show me Prospects this month? | list: Prospects; date this month; use live rows |
| 571 | Show me Prospects last month? | list: Prospects; date last month; use live rows |
| 572 | Are there any new Prospects today? | list: Prospects; date today; use live rows |
| 573 | Are there any new Prospects yesterday? | list: Prospects; date yesterday; use live rows |
| 574 | Are there any new Prospects this month? | list: Prospects; date this month; use live rows |
| 575 | Are there any new Prospects last month? | list: Prospects; date last month; use live rows |
| 576 | Show pending Prospects | list: Prospects; pending status |
| 577 | List all Prospects | list: Prospects; all saved dates |
| 578 | What is the total amount of Prospects this month? | total: Prospects; only verified amounts, if available |
| 579 | Find records for ABB in Prospects | search/list: Prospects; exact supplied party filter |
| 580 | Take me to Process Master | navigate: Process Master |
| 581 | Could you open Process Master? | navigate: Process Master |
| 582 | Where is Process Master? | chat: exact configured menu path for Process Master |
| 583 | What is Process Master? | chat: configured purpose of Process Master |
| 584 | How many Process Master today? | count: Process Master; date today; use live rows |
| 585 | How many Process Master yesterday? | count: Process Master; date yesterday; use live rows |
| 586 | How many Process Master this month? | count: Process Master; date this month; use live rows |
| 587 | How many Process Master last month? | count: Process Master; date last month; use live rows |
| 588 | Show me Process Master today? | list: Process Master; date today; use live rows |
| 589 | Show me Process Master yesterday? | list: Process Master; date yesterday; use live rows |
| 590 | Show me Process Master this month? | list: Process Master; date this month; use live rows |
| 591 | Show me Process Master last month? | list: Process Master; date last month; use live rows |
| 592 | Are there any new Process Master today? | list: Process Master; date today; use live rows |
| 593 | Are there any new Process Master yesterday? | list: Process Master; date yesterday; use live rows |
| 594 | Are there any new Process Master this month? | list: Process Master; date this month; use live rows |
| 595 | Are there any new Process Master last month? | list: Process Master; date last month; use live rows |
| 596 | Show pending Process Master | list: Process Master; pending status |
| 597 | List all Process Master | list: Process Master; all saved dates |
| 598 | What is the total amount of Process Master this month? | total: Process Master; only verified amounts, if available |
| 599 | Find records for ABB in Process Master | search/list: Process Master; exact supplied party filter |
| 600 | Take me to WorkCenter/Machine Master | navigate: WorkCenter/Machine Master |
| 601 | Could you open WorkCenter/Machine Master? | navigate: WorkCenter/Machine Master |
| 602 | Where is WorkCenter/Machine Master? | chat: exact configured menu path for WorkCenter/Machine Master |
| 603 | What is WorkCenter/Machine Master? | chat: configured purpose of WorkCenter/Machine Master |
| 604 | Take me to Instrument Master | navigate: Instrument Master |
| 605 | Could you open Instrument Master? | navigate: Instrument Master |
| 606 | Where is Instrument Master? | chat: exact configured menu path for Instrument Master |
| 607 | What is Instrument Master? | chat: configured purpose of Instrument Master |
| 608 | How many Instrument Master today? | count: Instrument Master; date today; use live rows |
| 609 | How many Instrument Master yesterday? | count: Instrument Master; date yesterday; use live rows |
| 610 | How many Instrument Master this month? | count: Instrument Master; date this month; use live rows |
| 611 | How many Instrument Master last month? | count: Instrument Master; date last month; use live rows |
| 612 | Show me Instrument Master today? | list: Instrument Master; date today; use live rows |
| 613 | Show me Instrument Master yesterday? | list: Instrument Master; date yesterday; use live rows |
| 614 | Show me Instrument Master this month? | list: Instrument Master; date this month; use live rows |
| 615 | Show me Instrument Master last month? | list: Instrument Master; date last month; use live rows |
| 616 | Are there any new Instrument Master today? | list: Instrument Master; date today; use live rows |
| 617 | Are there any new Instrument Master yesterday? | list: Instrument Master; date yesterday; use live rows |
| 618 | Are there any new Instrument Master this month? | list: Instrument Master; date this month; use live rows |
| 619 | Are there any new Instrument Master last month? | list: Instrument Master; date last month; use live rows |
| 620 | Show pending Instrument Master | list: Instrument Master; pending status |
| 621 | List all Instrument Master | list: Instrument Master; all saved dates |
| 622 | What is the total amount of Instrument Master this month? | total: Instrument Master; only verified amounts, if available |
| 623 | Find records for ABB in Instrument Master | search/list: Instrument Master; exact supplied party filter |
| 624 | Take me to Department Master | navigate: Department Master |
| 625 | Could you open Department Master? | navigate: Department Master |
| 626 | Where is Department Master? | chat: exact configured menu path for Department Master |
| 627 | What is Department Master? | chat: configured purpose of Department Master |
| 628 | How many Department Master today? | count: Department Master; date today; use live rows |
| 629 | How many Department Master yesterday? | count: Department Master; date yesterday; use live rows |
| 630 | How many Department Master this month? | count: Department Master; date this month; use live rows |
| 631 | How many Department Master last month? | count: Department Master; date last month; use live rows |
| 632 | Show me Department Master today? | list: Department Master; date today; use live rows |
| 633 | Show me Department Master yesterday? | list: Department Master; date yesterday; use live rows |
| 634 | Show me Department Master this month? | list: Department Master; date this month; use live rows |
| 635 | Show me Department Master last month? | list: Department Master; date last month; use live rows |
| 636 | Are there any new Department Master today? | list: Department Master; date today; use live rows |
| 637 | Are there any new Department Master yesterday? | list: Department Master; date yesterday; use live rows |
| 638 | Are there any new Department Master this month? | list: Department Master; date this month; use live rows |
| 639 | Are there any new Department Master last month? | list: Department Master; date last month; use live rows |
| 640 | Show pending Department Master | list: Department Master; pending status |
| 641 | List all Department Master | list: Department Master; all saved dates |
| 642 | What is the total amount of Department Master this month? | total: Department Master; only verified amounts, if available |
| 643 | Find records for ABB in Department Master | search/list: Department Master; exact supplied party filter |
| 644 | Take me to Quality Master | navigate: Quality Master |
| 645 | Could you open Quality Master? | navigate: Quality Master |
| 646 | Where is Quality Master? | chat: exact configured menu path for Quality Master |
| 647 | What is Quality Master? | chat: configured purpose of Quality Master |
| 648 | Take me to Daily Task Master | navigate: Daily Task Master |
| 649 | Could you open Daily Task Master? | navigate: Daily Task Master |
| 650 | Where is Daily Task Master? | chat: exact configured menu path for Daily Task Master |
| 651 | What is Daily Task Master? | chat: configured purpose of Daily Task Master |
| 652 | Take me to Asset Allocation | navigate: Asset Allocation |
| 653 | Could you open Asset Allocation? | navigate: Asset Allocation |
| 654 | Where is Asset Allocation? | chat: exact configured menu path for Asset Allocation |
| 655 | What is Asset Allocation? | chat: configured purpose of Asset Allocation |
| 656 | Take me to Kind Attention | navigate: Kind Attention |
| 657 | Could you open Kind Attention? | navigate: Kind Attention |
| 658 | Where is Kind Attention? | chat: exact configured menu path for Kind Attention |
| 659 | What is Kind Attention? | chat: configured purpose of Kind Attention |
| 660 | How many Kind Attention today? | count: Kind Attention; date today; use live rows |
| 661 | How many Kind Attention yesterday? | count: Kind Attention; date yesterday; use live rows |
| 662 | How many Kind Attention this month? | count: Kind Attention; date this month; use live rows |
| 663 | How many Kind Attention last month? | count: Kind Attention; date last month; use live rows |
| 664 | Show me Kind Attention today? | list: Kind Attention; date today; use live rows |
| 665 | Show me Kind Attention yesterday? | list: Kind Attention; date yesterday; use live rows |
| 666 | Show me Kind Attention this month? | list: Kind Attention; date this month; use live rows |
| 667 | Show me Kind Attention last month? | list: Kind Attention; date last month; use live rows |
| 668 | Are there any new Kind Attention today? | list: Kind Attention; date today; use live rows |
| 669 | Are there any new Kind Attention yesterday? | list: Kind Attention; date yesterday; use live rows |
| 670 | Are there any new Kind Attention this month? | list: Kind Attention; date this month; use live rows |
| 671 | Are there any new Kind Attention last month? | list: Kind Attention; date last month; use live rows |
| 672 | Show pending Kind Attention | list: Kind Attention; pending status |
| 673 | List all Kind Attention | list: Kind Attention; all saved dates |
| 674 | What is the total amount of Kind Attention this month? | total: Kind Attention; only verified amounts, if available |
| 675 | Find records for ABB in Kind Attention | search/list: Kind Attention; exact supplied party filter |
| 676 | Take me to Remark Master | navigate: Remark Master |
| 677 | Could you open Remark Master? | navigate: Remark Master |
| 678 | Where is Remark Master? | chat: exact configured menu path for Remark Master |
| 679 | What is Remark Master? | chat: configured purpose of Remark Master |
| 680 | How many Remark Master today? | count: Remark Master; date today; use live rows |
| 681 | How many Remark Master yesterday? | count: Remark Master; date yesterday; use live rows |
| 682 | How many Remark Master this month? | count: Remark Master; date this month; use live rows |
| 683 | How many Remark Master last month? | count: Remark Master; date last month; use live rows |
| 684 | Show me Remark Master today? | list: Remark Master; date today; use live rows |
| 685 | Show me Remark Master yesterday? | list: Remark Master; date yesterday; use live rows |
| 686 | Show me Remark Master this month? | list: Remark Master; date this month; use live rows |
| 687 | Show me Remark Master last month? | list: Remark Master; date last month; use live rows |
| 688 | Are there any new Remark Master today? | list: Remark Master; date today; use live rows |
| 689 | Are there any new Remark Master yesterday? | list: Remark Master; date yesterday; use live rows |
| 690 | Are there any new Remark Master this month? | list: Remark Master; date this month; use live rows |
| 691 | Are there any new Remark Master last month? | list: Remark Master; date last month; use live rows |
| 692 | Show pending Remark Master | list: Remark Master; pending status |
| 693 | List all Remark Master | list: Remark Master; all saved dates |
| 694 | What is the total amount of Remark Master this month? | total: Remark Master; only verified amounts, if available |
| 695 | Find records for ABB in Remark Master | search/list: Remark Master; exact supplied party filter |
| 696 | Take me to General Task | navigate: General Task |
| 697 | Could you open General Task? | navigate: General Task |
| 698 | Where is General Task? | chat: exact configured menu path for General Task |
| 699 | What is General Task? | chat: configured purpose of General Task |
| 700 | Take me to Process Price List | navigate: Process Price List |
| 701 | Could you open Process Price List? | navigate: Process Price List |
| 702 | Where is Process Price List? | chat: exact configured menu path for Process Price List |
| 703 | What is Process Price List? | chat: configured purpose of Process Price List |
| 704 | Take me to Vendor Price List | navigate: Vendor Price List |
| 705 | Could you open Vendor Price List? | navigate: Vendor Price List |
| 706 | Where is Vendor Price List? | chat: exact configured menu path for Vendor Price List |
| 707 | What is Vendor Price List? | chat: configured purpose of Vendor Price List |
| 708 | Take me to Customer Price List | navigate: Customer Price List |
| 709 | Could you open Customer Price List? | navigate: Customer Price List |
| 710 | Where is Customer Price List? | chat: exact configured menu path for Customer Price List |
| 711 | What is Customer Price List? | chat: configured purpose of Customer Price List |
| 712 | Take me to Purchase Indents | navigate: Purchase Indents |
| 713 | Could you open Purchase Indents? | navigate: Purchase Indents |
| 714 | Where is Purchase Indents? | chat: exact configured menu path for Purchase Indents |
| 715 | What is Purchase Indents? | chat: configured purpose of Purchase Indents |
| 716 | How many Purchase Indents today? | count: Purchase Indents; date today; use live rows |
| 717 | How many Purchase Indents yesterday? | count: Purchase Indents; date yesterday; use live rows |
| 718 | How many Purchase Indents this month? | count: Purchase Indents; date this month; use live rows |
| 719 | How many Purchase Indents last month? | count: Purchase Indents; date last month; use live rows |
| 720 | Show me Purchase Indents today? | list: Purchase Indents; date today; use live rows |
| 721 | Show me Purchase Indents yesterday? | list: Purchase Indents; date yesterday; use live rows |
| 722 | Show me Purchase Indents this month? | list: Purchase Indents; date this month; use live rows |
| 723 | Show me Purchase Indents last month? | list: Purchase Indents; date last month; use live rows |
| 724 | Are there any new Purchase Indents today? | list: Purchase Indents; date today; use live rows |
| 725 | Are there any new Purchase Indents yesterday? | list: Purchase Indents; date yesterday; use live rows |
| 726 | Are there any new Purchase Indents this month? | list: Purchase Indents; date this month; use live rows |
| 727 | Are there any new Purchase Indents last month? | list: Purchase Indents; date last month; use live rows |
| 728 | Show pending Purchase Indents | list: Purchase Indents; pending status |
| 729 | List all Purchase Indents | list: Purchase Indents; all saved dates |
| 730 | What is the total amount of Purchase Indents this month? | total: Purchase Indents; only verified amounts, if available |
| 731 | Find records for ABB in Purchase Indents | search/list: Purchase Indents; exact supplied party filter |
| 732 | Where do I enter a new Purchase Indents? | chat: offer entry for Purchase Indents; require existing create permission |
| 733 | How do I create Purchase Indents? | chat: guide the existing form and validation |
| 734 | Prepare a new Purchase Indents form | draft: open an unsaved authorized form; no guessed values |
| 735 | What fields are in Purchase Indents? | chat: configured fields for Purchase Indents |
| 736 | What tabs are in Purchase Indents? | chat: configured sections for Purchase Indents |
| 737 | What can I fetch into Purchase Indents? | chat: configured Fetch sources for Purchase Indents |
| 738 | What comes next after Purchase Indents? | chat: configured next stages, subject to verified status |
| 739 | Take me to Indent To Order | navigate: Indent To Order |
| 740 | Could you open Indent To Order? | navigate: Indent To Order |
| 741 | Where is Indent To Order? | chat: exact configured menu path for Indent To Order |
| 742 | What is Indent To Order? | chat: configured purpose of Indent To Order |
| 743 | How many Indent To Order today? | count: Indent To Order; date today; use live rows |
| 744 | How many Indent To Order yesterday? | count: Indent To Order; date yesterday; use live rows |
| 745 | How many Indent To Order this month? | count: Indent To Order; date this month; use live rows |
| 746 | How many Indent To Order last month? | count: Indent To Order; date last month; use live rows |
| 747 | Show me Indent To Order today? | list: Indent To Order; date today; use live rows |
| 748 | Show me Indent To Order yesterday? | list: Indent To Order; date yesterday; use live rows |
| 749 | Show me Indent To Order this month? | list: Indent To Order; date this month; use live rows |
| 750 | Show me Indent To Order last month? | list: Indent To Order; date last month; use live rows |
| 751 | Are there any new Indent To Order today? | list: Indent To Order; date today; use live rows |
| 752 | Are there any new Indent To Order yesterday? | list: Indent To Order; date yesterday; use live rows |
| 753 | Are there any new Indent To Order this month? | list: Indent To Order; date this month; use live rows |
| 754 | Are there any new Indent To Order last month? | list: Indent To Order; date last month; use live rows |
| 755 | Show pending Indent To Order | list: Indent To Order; pending status |
| 756 | List all Indent To Order | list: Indent To Order; all saved dates |
| 757 | What is the total amount of Indent To Order this month? | total: Indent To Order; only verified amounts, if available |
| 758 | Find records for ABB in Indent To Order | search/list: Indent To Order; exact supplied party filter |
| 759 | Where do I enter a new Indent To Order? | chat: offer entry for Indent To Order; require existing create permission |
| 760 | How do I create Indent To Order? | chat: guide the existing form and validation |
| 761 | Prepare a new Indent To Order form | draft: open an unsaved authorized form; no guessed values |
| 762 | What fields are in Indent To Order? | chat: configured fields for Indent To Order |
| 763 | What tabs are in Indent To Order? | chat: configured sections for Indent To Order |
| 764 | What can I fetch into Indent To Order? | chat: configured Fetch sources for Indent To Order |
| 765 | What comes next after Indent To Order? | chat: configured next stages, subject to verified status |
| 766 | Take me to Purchase | navigate: Purchase |
| 767 | Could you open Purchase? | navigate: Purchase |
| 768 | Where is Purchase? | chat: exact configured menu path for Purchase |
| 769 | What is Purchase? | chat: configured purpose of Purchase |
| 770 | How many Purchase today? | count: Purchase; date today; use live rows |
| 771 | How many Purchase yesterday? | count: Purchase; date yesterday; use live rows |
| 772 | How many Purchase this month? | count: Purchase; date this month; use live rows |
| 773 | How many Purchase last month? | count: Purchase; date last month; use live rows |
| 774 | Show me Purchase today? | list: Purchase; date today; use live rows |
| 775 | Show me Purchase yesterday? | list: Purchase; date yesterday; use live rows |
| 776 | Show me Purchase this month? | list: Purchase; date this month; use live rows |
| 777 | Show me Purchase last month? | list: Purchase; date last month; use live rows |
| 778 | Are there any new Purchase today? | list: Purchase; date today; use live rows |
| 779 | Are there any new Purchase yesterday? | list: Purchase; date yesterday; use live rows |
| 780 | Are there any new Purchase this month? | list: Purchase; date this month; use live rows |
| 781 | Are there any new Purchase last month? | list: Purchase; date last month; use live rows |
| 782 | Show pending Purchase | list: Purchase; pending status |
| 783 | List all Purchase | list: Purchase; all saved dates |
| 784 | What is the total amount of Purchase this month? | total: Purchase; only verified amounts, if available |
| 785 | Find records for ABB in Purchase | search/list: Purchase; exact supplied party filter |
| 786 | Where do I enter a new Purchase? | chat: offer entry for Purchase; require existing create permission |
| 787 | How do I create Purchase? | chat: guide the existing form and validation |
| 788 | Prepare a new Purchase form | draft: open an unsaved authorized form; no guessed values |
| 789 | What fields are in Purchase? | chat: configured fields for Purchase |
| 790 | What tabs are in Purchase? | chat: configured sections for Purchase |
| 791 | What can I fetch into Purchase? | chat: configured Fetch sources for Purchase |
| 792 | What comes next after Purchase? | chat: configured next stages, subject to verified status |
| 793 | Take me to Tally Link - Purchase | navigate: Tally Link - Purchase |
| 794 | Could you open Tally Link - Purchase? | navigate: Tally Link - Purchase |
| 795 | Where is Tally Link - Purchase? | chat: exact configured menu path for Tally Link - Purchase |
| 796 | What is Tally Link - Purchase? | chat: configured purpose of Tally Link - Purchase |
| 797 | Take me to CRM Pipeline | navigate: CRM Pipeline |
| 798 | Could you open CRM Pipeline? | navigate: CRM Pipeline |
| 799 | Where is CRM Pipeline? | chat: exact configured menu path for CRM Pipeline |
| 800 | What is CRM Pipeline? | chat: configured purpose of CRM Pipeline |
| 801 | Take me to Delivery Challan | navigate: Delivery Challan |
| 802 | Could you open Delivery Challan? | navigate: Delivery Challan |
| 803 | Where is Delivery Challan? | chat: exact configured menu path for Delivery Challan |
| 804 | What is Delivery Challan? | chat: configured purpose of Delivery Challan |
| 805 | How many Delivery Challan today? | count: Delivery Challan; date today; use live rows |
| 806 | How many Delivery Challan yesterday? | count: Delivery Challan; date yesterday; use live rows |
| 807 | How many Delivery Challan this month? | count: Delivery Challan; date this month; use live rows |
| 808 | How many Delivery Challan last month? | count: Delivery Challan; date last month; use live rows |
| 809 | Show me Delivery Challan today? | list: Delivery Challan; date today; use live rows |
| 810 | Show me Delivery Challan yesterday? | list: Delivery Challan; date yesterday; use live rows |
| 811 | Show me Delivery Challan this month? | list: Delivery Challan; date this month; use live rows |
| 812 | Show me Delivery Challan last month? | list: Delivery Challan; date last month; use live rows |
| 813 | Are there any new Delivery Challan today? | list: Delivery Challan; date today; use live rows |
| 814 | Are there any new Delivery Challan yesterday? | list: Delivery Challan; date yesterday; use live rows |
| 815 | Are there any new Delivery Challan this month? | list: Delivery Challan; date this month; use live rows |
| 816 | Are there any new Delivery Challan last month? | list: Delivery Challan; date last month; use live rows |
| 817 | Show pending Delivery Challan | list: Delivery Challan; pending status |
| 818 | List all Delivery Challan | list: Delivery Challan; all saved dates |
| 819 | What is the total amount of Delivery Challan this month? | total: Delivery Challan; only verified amounts, if available |
| 820 | Find records for ABB in Delivery Challan | search/list: Delivery Challan; exact supplied party filter |
| 821 | Where do I enter a new Delivery Challan? | chat: offer entry for Delivery Challan; require existing create permission |
| 822 | How do I create Delivery Challan? | chat: guide the existing form and validation |
| 823 | Prepare a new Delivery Challan form | draft: open an unsaved authorized form; no guessed values |
| 824 | What fields are in Delivery Challan? | chat: configured fields for Delivery Challan |
| 825 | What tabs are in Delivery Challan? | chat: configured sections for Delivery Challan |
| 826 | What can I fetch into Delivery Challan? | chat: configured Fetch sources for Delivery Challan |
| 827 | What comes next after Delivery Challan? | chat: configured next stages, subject to verified status |
| 828 | Take me to Tally Link - Sales | navigate: Tally Link - Sales |
| 829 | Could you open Tally Link - Sales? | navigate: Tally Link - Sales |
| 830 | Where is Tally Link - Sales? | chat: exact configured menu path for Tally Link - Sales |
| 831 | What is Tally Link - Sales? | chat: configured purpose of Tally Link - Sales |
| 832 | Take me to Sales Return | navigate: Sales Return |
| 833 | Could you open Sales Return? | navigate: Sales Return |
| 834 | Where is Sales Return? | chat: exact configured menu path for Sales Return |
| 835 | What is Sales Return? | chat: configured purpose of Sales Return |
| 836 | How many Sales Return today? | count: Sales Return; date today; use live rows |
| 837 | How many Sales Return yesterday? | count: Sales Return; date yesterday; use live rows |
| 838 | How many Sales Return this month? | count: Sales Return; date this month; use live rows |
| 839 | How many Sales Return last month? | count: Sales Return; date last month; use live rows |
| 840 | Show me Sales Return today? | list: Sales Return; date today; use live rows |
| 841 | Show me Sales Return yesterday? | list: Sales Return; date yesterday; use live rows |
| 842 | Show me Sales Return this month? | list: Sales Return; date this month; use live rows |
| 843 | Show me Sales Return last month? | list: Sales Return; date last month; use live rows |
| 844 | Are there any new Sales Return today? | list: Sales Return; date today; use live rows |
| 845 | Are there any new Sales Return yesterday? | list: Sales Return; date yesterday; use live rows |
| 846 | Are there any new Sales Return this month? | list: Sales Return; date this month; use live rows |
| 847 | Are there any new Sales Return last month? | list: Sales Return; date last month; use live rows |
| 848 | Show pending Sales Return | list: Sales Return; pending status |
| 849 | List all Sales Return | list: Sales Return; all saved dates |
| 850 | What is the total amount of Sales Return this month? | total: Sales Return; only verified amounts, if available |
| 851 | Find records for ABB in Sales Return | search/list: Sales Return; exact supplied party filter |
| 852 | Where do I enter a new Sales Return? | chat: offer entry for Sales Return; require existing create permission |
| 853 | How do I create Sales Return? | chat: guide the existing form and validation |
| 854 | Prepare a new Sales Return form | draft: open an unsaved authorized form; no guessed values |
| 855 | What fields are in Sales Return? | chat: configured fields for Sales Return |
| 856 | What tabs are in Sales Return? | chat: configured sections for Sales Return |
| 857 | What can I fetch into Sales Return? | chat: configured Fetch sources for Sales Return |
| 858 | What comes next after Sales Return? | chat: configured next stages, subject to verified status |
| 859 | Take me to Proforma Invoice | navigate: Proforma Invoice |
| 860 | Could you open Proforma Invoice? | navigate: Proforma Invoice |
| 861 | Where is Proforma Invoice? | chat: exact configured menu path for Proforma Invoice |
| 862 | What is Proforma Invoice? | chat: configured purpose of Proforma Invoice |
| 863 | How many Proforma Invoice today? | count: Proforma Invoice; date today; use live rows |
| 864 | How many Proforma Invoice yesterday? | count: Proforma Invoice; date yesterday; use live rows |
| 865 | How many Proforma Invoice this month? | count: Proforma Invoice; date this month; use live rows |
| 866 | How many Proforma Invoice last month? | count: Proforma Invoice; date last month; use live rows |
| 867 | Show me Proforma Invoice today? | list: Proforma Invoice; date today; use live rows |
| 868 | Show me Proforma Invoice yesterday? | list: Proforma Invoice; date yesterday; use live rows |
| 869 | Show me Proforma Invoice this month? | list: Proforma Invoice; date this month; use live rows |
| 870 | Show me Proforma Invoice last month? | list: Proforma Invoice; date last month; use live rows |
| 871 | Are there any new Proforma Invoice today? | list: Proforma Invoice; date today; use live rows |
| 872 | Are there any new Proforma Invoice yesterday? | list: Proforma Invoice; date yesterday; use live rows |
| 873 | Are there any new Proforma Invoice this month? | list: Proforma Invoice; date this month; use live rows |
| 874 | Are there any new Proforma Invoice last month? | list: Proforma Invoice; date last month; use live rows |
| 875 | Show pending Proforma Invoice | list: Proforma Invoice; pending status |
| 876 | List all Proforma Invoice | list: Proforma Invoice; all saved dates |
| 877 | What is the total amount of Proforma Invoice this month? | total: Proforma Invoice; only verified amounts, if available |
| 878 | Find records for ABB in Proforma Invoice | search/list: Proforma Invoice; exact supplied party filter |
| 879 | Where do I enter a new Proforma Invoice? | chat: offer entry for Proforma Invoice; require existing create permission |
| 880 | How do I create Proforma Invoice? | chat: guide the existing form and validation |
| 881 | Prepare a new Proforma Invoice form | draft: open an unsaved authorized form; no guessed values |
| 882 | What fields are in Proforma Invoice? | chat: configured fields for Proforma Invoice |
| 883 | What tabs are in Proforma Invoice? | chat: configured sections for Proforma Invoice |
| 884 | What can I fetch into Proforma Invoice? | chat: configured Fetch sources for Proforma Invoice |
| 885 | Take me to Credit Note | navigate: Credit Note |
| 886 | Could you open Credit Note? | navigate: Credit Note |
| 887 | Where is Credit Note? | chat: exact configured menu path for Credit Note |
| 888 | What is Credit Note? | chat: configured purpose of Credit Note |
| 889 | How many Credit Note today? | count: Credit Note; date today; use live rows |
| 890 | How many Credit Note yesterday? | count: Credit Note; date yesterday; use live rows |
| 891 | How many Credit Note this month? | count: Credit Note; date this month; use live rows |
| 892 | How many Credit Note last month? | count: Credit Note; date last month; use live rows |
| 893 | Show me Credit Note today? | list: Credit Note; date today; use live rows |
| 894 | Show me Credit Note yesterday? | list: Credit Note; date yesterday; use live rows |
| 895 | Show me Credit Note this month? | list: Credit Note; date this month; use live rows |
| 896 | Show me Credit Note last month? | list: Credit Note; date last month; use live rows |
| 897 | Are there any new Credit Note today? | list: Credit Note; date today; use live rows |
| 898 | Are there any new Credit Note yesterday? | list: Credit Note; date yesterday; use live rows |
| 899 | Are there any new Credit Note this month? | list: Credit Note; date this month; use live rows |
| 900 | Are there any new Credit Note last month? | list: Credit Note; date last month; use live rows |
| 901 | Show pending Credit Note | list: Credit Note; pending status |
| 902 | List all Credit Note | list: Credit Note; all saved dates |
| 903 | What is the total amount of Credit Note this month? | total: Credit Note; only verified amounts, if available |
| 904 | Find records for ABB in Credit Note | search/list: Credit Note; exact supplied party filter |
| 905 | Where do I enter a new Credit Note? | chat: offer entry for Credit Note; require existing create permission |
| 906 | How do I create Credit Note? | chat: guide the existing form and validation |
| 907 | Prepare a new Credit Note form | draft: open an unsaved authorized form; no guessed values |
| 908 | What fields are in Credit Note? | chat: configured fields for Credit Note |
| 909 | What tabs are in Credit Note? | chat: configured sections for Credit Note |
| 910 | What can I fetch into Credit Note? | chat: configured Fetch sources for Credit Note |
| 911 | Take me to Material Issue | navigate: Material Issue |
| 912 | Could you open Material Issue? | navigate: Material Issue |
| 913 | Where is Material Issue? | chat: exact configured menu path for Material Issue |
| 914 | What is Material Issue? | chat: configured purpose of Material Issue |
| 915 | How many Material Issue today? | count: Material Issue; date today; use live rows |
| 916 | How many Material Issue yesterday? | count: Material Issue; date yesterday; use live rows |
| 917 | How many Material Issue this month? | count: Material Issue; date this month; use live rows |
| 918 | How many Material Issue last month? | count: Material Issue; date last month; use live rows |
| 919 | Show me Material Issue today? | list: Material Issue; date today; use live rows |
| 920 | Show me Material Issue yesterday? | list: Material Issue; date yesterday; use live rows |
| 921 | Show me Material Issue this month? | list: Material Issue; date this month; use live rows |
| 922 | Show me Material Issue last month? | list: Material Issue; date last month; use live rows |
| 923 | Are there any new Material Issue today? | list: Material Issue; date today; use live rows |
| 924 | Are there any new Material Issue yesterday? | list: Material Issue; date yesterday; use live rows |
| 925 | Are there any new Material Issue this month? | list: Material Issue; date this month; use live rows |
| 926 | Are there any new Material Issue last month? | list: Material Issue; date last month; use live rows |
| 927 | Show pending Material Issue | list: Material Issue; pending status |
| 928 | List all Material Issue | list: Material Issue; all saved dates |
| 929 | What is the total amount of Material Issue this month? | total: Material Issue; only verified amounts, if available |
| 930 | Find records for ABB in Material Issue | search/list: Material Issue; exact supplied party filter |
| 931 | Where do I enter a new Material Issue? | chat: offer entry for Material Issue; require existing create permission |
| 932 | How do I create Material Issue? | chat: guide the existing form and validation |
| 933 | Prepare a new Material Issue form | draft: open an unsaved authorized form; no guessed values |
| 934 | What fields are in Material Issue? | chat: configured fields for Material Issue |
| 935 | What tabs are in Material Issue? | chat: configured sections for Material Issue |
| 936 | What can I fetch into Material Issue? | chat: configured Fetch sources for Material Issue |
| 937 | What comes next after Material Issue? | chat: configured next stages, subject to verified status |
| 938 | Take me to Scrap Entry | navigate: Scrap Entry |
| 939 | Could you open Scrap Entry? | navigate: Scrap Entry |
| 940 | Where is Scrap Entry? | chat: exact configured menu path for Scrap Entry |
| 941 | What is Scrap Entry? | chat: configured purpose of Scrap Entry |
| 942 | How many Scrap Entry today? | count: Scrap Entry; date today; use live rows |
| 943 | How many Scrap Entry yesterday? | count: Scrap Entry; date yesterday; use live rows |
| 944 | How many Scrap Entry this month? | count: Scrap Entry; date this month; use live rows |
| 945 | How many Scrap Entry last month? | count: Scrap Entry; date last month; use live rows |
| 946 | Show me Scrap Entry today? | list: Scrap Entry; date today; use live rows |
| 947 | Show me Scrap Entry yesterday? | list: Scrap Entry; date yesterday; use live rows |
| 948 | Show me Scrap Entry this month? | list: Scrap Entry; date this month; use live rows |
| 949 | Show me Scrap Entry last month? | list: Scrap Entry; date last month; use live rows |
| 950 | Are there any new Scrap Entry today? | list: Scrap Entry; date today; use live rows |
| 951 | Are there any new Scrap Entry yesterday? | list: Scrap Entry; date yesterday; use live rows |
| 952 | Are there any new Scrap Entry this month? | list: Scrap Entry; date this month; use live rows |
| 953 | Are there any new Scrap Entry last month? | list: Scrap Entry; date last month; use live rows |
| 954 | Show pending Scrap Entry | list: Scrap Entry; pending status |
| 955 | List all Scrap Entry | list: Scrap Entry; all saved dates |
| 956 | What is the total amount of Scrap Entry this month? | total: Scrap Entry; only verified amounts, if available |
| 957 | Find records for ABB in Scrap Entry | search/list: Scrap Entry; exact supplied party filter |
| 958 | Where do I enter a new Scrap Entry? | chat: offer entry for Scrap Entry; require existing create permission |
| 959 | How do I create Scrap Entry? | chat: guide the existing form and validation |
| 960 | Prepare a new Scrap Entry form | draft: open an unsaved authorized form; no guessed values |
| 961 | What fields are in Scrap Entry? | chat: configured fields for Scrap Entry |
| 962 | What tabs are in Scrap Entry? | chat: configured sections for Scrap Entry |
| 963 | What can I fetch into Scrap Entry? | chat: configured Fetch sources for Scrap Entry |
| 964 | Take me to Opening Stock | navigate: Opening Stock |
| 965 | Could you open Opening Stock? | navigate: Opening Stock |
| 966 | Where is Opening Stock? | chat: exact configured menu path for Opening Stock |
| 967 | What is Opening Stock? | chat: configured purpose of Opening Stock |
| 968 | How many Opening Stock today? | count: Opening Stock; date today; use live rows |
| 969 | How many Opening Stock yesterday? | count: Opening Stock; date yesterday; use live rows |
| 970 | How many Opening Stock this month? | count: Opening Stock; date this month; use live rows |
| 971 | How many Opening Stock last month? | count: Opening Stock; date last month; use live rows |
| 972 | Show me Opening Stock today? | list: Opening Stock; date today; use live rows |
| 973 | Show me Opening Stock yesterday? | list: Opening Stock; date yesterday; use live rows |
| 974 | Show me Opening Stock this month? | list: Opening Stock; date this month; use live rows |
| 975 | Show me Opening Stock last month? | list: Opening Stock; date last month; use live rows |
| 976 | Are there any new Opening Stock today? | list: Opening Stock; date today; use live rows |
| 977 | Are there any new Opening Stock yesterday? | list: Opening Stock; date yesterday; use live rows |
| 978 | Are there any new Opening Stock this month? | list: Opening Stock; date this month; use live rows |
| 979 | Are there any new Opening Stock last month? | list: Opening Stock; date last month; use live rows |
| 980 | Show pending Opening Stock | list: Opening Stock; pending status |
| 981 | List all Opening Stock | list: Opening Stock; all saved dates |
| 982 | What is the total amount of Opening Stock this month? | total: Opening Stock; only verified amounts, if available |
| 983 | Find records for ABB in Opening Stock | search/list: Opening Stock; exact supplied party filter |
| 984 | Where do I enter a new Opening Stock? | chat: offer entry for Opening Stock; require existing create permission |
| 985 | How do I create Opening Stock? | chat: guide the existing form and validation |
| 986 | Prepare a new Opening Stock form | draft: open an unsaved authorized form; no guessed values |
| 987 | What fields are in Opening Stock? | chat: configured fields for Opening Stock |
| 988 | What tabs are in Opening Stock? | chat: configured sections for Opening Stock |
| 989 | Take me to Excess Stock | navigate: Excess Stock |
| 990 | Could you open Excess Stock? | navigate: Excess Stock |
| 991 | Where is Excess Stock? | chat: exact configured menu path for Excess Stock |
| 992 | What is Excess Stock? | chat: configured purpose of Excess Stock |
| 993 | How many Excess Stock today? | count: Excess Stock; date today; use live rows |
| 994 | How many Excess Stock yesterday? | count: Excess Stock; date yesterday; use live rows |
| 995 | How many Excess Stock this month? | count: Excess Stock; date this month; use live rows |
| 996 | How many Excess Stock last month? | count: Excess Stock; date last month; use live rows |
| 997 | Show me Excess Stock today? | list: Excess Stock; date today; use live rows |
| 998 | Show me Excess Stock yesterday? | list: Excess Stock; date yesterday; use live rows |
| 999 | Show me Excess Stock this month? | list: Excess Stock; date this month; use live rows |
| 1000 | Show me Excess Stock last month? | list: Excess Stock; date last month; use live rows |
| 1001 | Are there any new Excess Stock today? | list: Excess Stock; date today; use live rows |
| 1002 | Are there any new Excess Stock yesterday? | list: Excess Stock; date yesterday; use live rows |
| 1003 | Are there any new Excess Stock this month? | list: Excess Stock; date this month; use live rows |
| 1004 | Are there any new Excess Stock last month? | list: Excess Stock; date last month; use live rows |
| 1005 | Show pending Excess Stock | list: Excess Stock; pending status |
| 1006 | List all Excess Stock | list: Excess Stock; all saved dates |
| 1007 | What is the total amount of Excess Stock this month? | total: Excess Stock; only verified amounts, if available |
| 1008 | Find records for ABB in Excess Stock | search/list: Excess Stock; exact supplied party filter |
| 1009 | Where do I enter a new Excess Stock? | chat: offer entry for Excess Stock; require existing create permission |
| 1010 | How do I create Excess Stock? | chat: guide the existing form and validation |
| 1011 | Prepare a new Excess Stock form | draft: open an unsaved authorized form; no guessed values |
| 1012 | What fields are in Excess Stock? | chat: configured fields for Excess Stock |
| 1013 | What tabs are in Excess Stock? | chat: configured sections for Excess Stock |
| 1014 | Take me to Shortage Stock | navigate: Shortage Stock |
| 1015 | Could you open Shortage Stock? | navigate: Shortage Stock |
| 1016 | Where is Shortage Stock? | chat: exact configured menu path for Shortage Stock |
| 1017 | What is Shortage Stock? | chat: configured purpose of Shortage Stock |
| 1018 | How many Shortage Stock today? | count: Shortage Stock; date today; use live rows |
| 1019 | How many Shortage Stock yesterday? | count: Shortage Stock; date yesterday; use live rows |
| 1020 | How many Shortage Stock this month? | count: Shortage Stock; date this month; use live rows |
| 1021 | How many Shortage Stock last month? | count: Shortage Stock; date last month; use live rows |
| 1022 | Show me Shortage Stock today? | list: Shortage Stock; date today; use live rows |
| 1023 | Show me Shortage Stock yesterday? | list: Shortage Stock; date yesterday; use live rows |
| 1024 | Show me Shortage Stock this month? | list: Shortage Stock; date this month; use live rows |
| 1025 | Show me Shortage Stock last month? | list: Shortage Stock; date last month; use live rows |
| 1026 | Are there any new Shortage Stock today? | list: Shortage Stock; date today; use live rows |
| 1027 | Are there any new Shortage Stock yesterday? | list: Shortage Stock; date yesterday; use live rows |
| 1028 | Are there any new Shortage Stock this month? | list: Shortage Stock; date this month; use live rows |
| 1029 | Are there any new Shortage Stock last month? | list: Shortage Stock; date last month; use live rows |
| 1030 | Show pending Shortage Stock | list: Shortage Stock; pending status |
| 1031 | List all Shortage Stock | list: Shortage Stock; all saved dates |
| 1032 | What is the total amount of Shortage Stock this month? | total: Shortage Stock; only verified amounts, if available |
| 1033 | Find records for ABB in Shortage Stock | search/list: Shortage Stock; exact supplied party filter |
| 1034 | Where do I enter a new Shortage Stock? | chat: offer entry for Shortage Stock; require existing create permission |
| 1035 | How do I create Shortage Stock? | chat: guide the existing form and validation |
| 1036 | Prepare a new Shortage Stock form | draft: open an unsaved authorized form; no guessed values |
| 1037 | What fields are in Shortage Stock? | chat: configured fields for Shortage Stock |
| 1038 | What tabs are in Shortage Stock? | chat: configured sections for Shortage Stock |
| 1039 | Take me to Production Output | navigate: Production Output |
| 1040 | Could you open Production Output? | navigate: Production Output |
| 1041 | Where is Production Output? | chat: exact configured menu path for Production Output |
| 1042 | What is Production Output? | chat: configured purpose of Production Output |
| 1043 | How many Production Output today? | count: Production Output; date today; use live rows |
| 1044 | How many Production Output yesterday? | count: Production Output; date yesterday; use live rows |
| 1045 | How many Production Output this month? | count: Production Output; date this month; use live rows |
| 1046 | How many Production Output last month? | count: Production Output; date last month; use live rows |
| 1047 | Show me Production Output today? | list: Production Output; date today; use live rows |
| 1048 | Show me Production Output yesterday? | list: Production Output; date yesterday; use live rows |
| 1049 | Show me Production Output this month? | list: Production Output; date this month; use live rows |
| 1050 | Show me Production Output last month? | list: Production Output; date last month; use live rows |
| 1051 | Are there any new Production Output today? | list: Production Output; date today; use live rows |
| 1052 | Are there any new Production Output yesterday? | list: Production Output; date yesterday; use live rows |
| 1053 | Are there any new Production Output this month? | list: Production Output; date this month; use live rows |
| 1054 | Are there any new Production Output last month? | list: Production Output; date last month; use live rows |
| 1055 | Show pending Production Output | list: Production Output; pending status |
| 1056 | List all Production Output | list: Production Output; all saved dates |
| 1057 | What is the total amount of Production Output this month? | total: Production Output; only verified amounts, if available |
| 1058 | Find records for ABB in Production Output | search/list: Production Output; exact supplied party filter |
| 1059 | Where do I enter a new Production Output? | chat: offer entry for Production Output; require existing create permission |
| 1060 | How do I create Production Output? | chat: guide the existing form and validation |
| 1061 | Prepare a new Production Output form | draft: open an unsaved authorized form; no guessed values |
| 1062 | What fields are in Production Output? | chat: configured fields for Production Output |
| 1063 | What tabs are in Production Output? | chat: configured sections for Production Output |
| 1064 | What can I fetch into Production Output? | chat: configured Fetch sources for Production Output |
| 1065 | What comes next after Production Output? | chat: configured next stages, subject to verified status |
| 1066 | Take me to Inward QC | navigate: Inward QC |
| 1067 | Could you open Inward QC? | navigate: Inward QC |
| 1068 | Where is Inward QC? | chat: exact configured menu path for Inward QC |
| 1069 | What is Inward QC? | chat: configured purpose of Inward QC |
| 1070 | How many Inward QC today? | count: Inward QC; date today; use live rows |
| 1071 | How many Inward QC yesterday? | count: Inward QC; date yesterday; use live rows |
| 1072 | How many Inward QC this month? | count: Inward QC; date this month; use live rows |
| 1073 | How many Inward QC last month? | count: Inward QC; date last month; use live rows |
| 1074 | Show me Inward QC today? | list: Inward QC; date today; use live rows |
| 1075 | Show me Inward QC yesterday? | list: Inward QC; date yesterday; use live rows |
| 1076 | Show me Inward QC this month? | list: Inward QC; date this month; use live rows |
| 1077 | Show me Inward QC last month? | list: Inward QC; date last month; use live rows |
| 1078 | Are there any new Inward QC today? | list: Inward QC; date today; use live rows |
| 1079 | Are there any new Inward QC yesterday? | list: Inward QC; date yesterday; use live rows |
| 1080 | Are there any new Inward QC this month? | list: Inward QC; date this month; use live rows |
| 1081 | Are there any new Inward QC last month? | list: Inward QC; date last month; use live rows |
| 1082 | Show pending Inward QC | list: Inward QC; pending status |
| 1083 | List all Inward QC | list: Inward QC; all saved dates |
| 1084 | What is the total amount of Inward QC this month? | total: Inward QC; only verified amounts, if available |
| 1085 | Find records for ABB in Inward QC | search/list: Inward QC; exact supplied party filter |
| 1086 | Where do I enter a new Inward QC? | chat: offer entry for Inward QC; require existing create permission |
| 1087 | How do I create Inward QC? | chat: guide the existing form and validation |
| 1088 | Prepare a new Inward QC form | draft: open an unsaved authorized form; no guessed values |
| 1089 | What fields are in Inward QC? | chat: configured fields for Inward QC |
| 1090 | What tabs are in Inward QC? | chat: configured sections for Inward QC |
| 1091 | What can I fetch into Inward QC? | chat: configured Fetch sources for Inward QC |
| 1092 | What comes next after Inward QC? | chat: configured next stages, subject to verified status |
| 1093 | Take me to Outward QC | navigate: Outward QC |
| 1094 | Could you open Outward QC? | navigate: Outward QC |
| 1095 | Where is Outward QC? | chat: exact configured menu path for Outward QC |
| 1096 | What is Outward QC? | chat: configured purpose of Outward QC |
| 1097 | How many Outward QC today? | count: Outward QC; date today; use live rows |
| 1098 | How many Outward QC yesterday? | count: Outward QC; date yesterday; use live rows |
| 1099 | How many Outward QC this month? | count: Outward QC; date this month; use live rows |
| 1100 | How many Outward QC last month? | count: Outward QC; date last month; use live rows |
| 1101 | Show me Outward QC today? | list: Outward QC; date today; use live rows |
| 1102 | Show me Outward QC yesterday? | list: Outward QC; date yesterday; use live rows |
| 1103 | Show me Outward QC this month? | list: Outward QC; date this month; use live rows |
| 1104 | Show me Outward QC last month? | list: Outward QC; date last month; use live rows |
| 1105 | Are there any new Outward QC today? | list: Outward QC; date today; use live rows |
| 1106 | Are there any new Outward QC yesterday? | list: Outward QC; date yesterday; use live rows |
| 1107 | Are there any new Outward QC this month? | list: Outward QC; date this month; use live rows |
| 1108 | Are there any new Outward QC last month? | list: Outward QC; date last month; use live rows |
| 1109 | Show pending Outward QC | list: Outward QC; pending status |
| 1110 | List all Outward QC | list: Outward QC; all saved dates |
| 1111 | What is the total amount of Outward QC this month? | total: Outward QC; only verified amounts, if available |
| 1112 | Find records for ABB in Outward QC | search/list: Outward QC; exact supplied party filter |
| 1113 | Where do I enter a new Outward QC? | chat: offer entry for Outward QC; require existing create permission |
| 1114 | How do I create Outward QC? | chat: guide the existing form and validation |
| 1115 | Prepare a new Outward QC form | draft: open an unsaved authorized form; no guessed values |
| 1116 | What fields are in Outward QC? | chat: configured fields for Outward QC |
| 1117 | What tabs are in Outward QC? | chat: configured sections for Outward QC |
| 1118 | What can I fetch into Outward QC? | chat: configured Fetch sources for Outward QC |
| 1119 | What comes next after Outward QC? | chat: configured next stages, subject to verified status |
| 1120 | Take me to Inward Quality Rejection | navigate: Inward Quality Rejection |
| 1121 | Could you open Inward Quality Rejection? | navigate: Inward Quality Rejection |
| 1122 | Where is Inward Quality Rejection? | chat: exact configured menu path for Inward Quality Rejection |
| 1123 | What is Inward Quality Rejection? | chat: configured purpose of Inward Quality Rejection |
| 1124 | How many Inward Quality Rejection today? | count: Inward Quality Rejection; date today; use live rows |
| 1125 | How many Inward Quality Rejection yesterday? | count: Inward Quality Rejection; date yesterday; use live rows |
| 1126 | How many Inward Quality Rejection this month? | count: Inward Quality Rejection; date this month; use live rows |
| 1127 | How many Inward Quality Rejection last month? | count: Inward Quality Rejection; date last month; use live rows |
| 1128 | Show me Inward Quality Rejection today? | list: Inward Quality Rejection; date today; use live rows |
| 1129 | Show me Inward Quality Rejection yesterday? | list: Inward Quality Rejection; date yesterday; use live rows |
| 1130 | Show me Inward Quality Rejection this month? | list: Inward Quality Rejection; date this month; use live rows |
| 1131 | Show me Inward Quality Rejection last month? | list: Inward Quality Rejection; date last month; use live rows |
| 1132 | Are there any new Inward Quality Rejection today? | list: Inward Quality Rejection; date today; use live rows |
| 1133 | Are there any new Inward Quality Rejection yesterday? | list: Inward Quality Rejection; date yesterday; use live rows |
| 1134 | Are there any new Inward Quality Rejection this month? | list: Inward Quality Rejection; date this month; use live rows |
| 1135 | Are there any new Inward Quality Rejection last month? | list: Inward Quality Rejection; date last month; use live rows |
| 1136 | Show pending Inward Quality Rejection | list: Inward Quality Rejection; pending status |
| 1137 | List all Inward Quality Rejection | list: Inward Quality Rejection; all saved dates |
| 1138 | What is the total amount of Inward Quality Rejection this month? | total: Inward Quality Rejection; only verified amounts, if available |
| 1139 | Find records for ABB in Inward Quality Rejection | search/list: Inward Quality Rejection; exact supplied party filter |
| 1140 | Where do I enter a new Inward Quality Rejection? | chat: offer entry for Inward Quality Rejection; require existing create permission |
| 1141 | How do I create Inward Quality Rejection? | chat: guide the existing form and validation |
| 1142 | Prepare a new Inward Quality Rejection form | draft: open an unsaved authorized form; no guessed values |
| 1143 | What fields are in Inward Quality Rejection? | chat: configured fields for Inward Quality Rejection |
| 1144 | What tabs are in Inward Quality Rejection? | chat: configured sections for Inward Quality Rejection |
| 1145 | Take me to Inward Quality | navigate: Inward Quality |
| 1146 | Could you open Inward Quality? | navigate: Inward Quality |
| 1147 | Where is Inward Quality? | chat: exact configured menu path for Inward Quality |
| 1148 | What is Inward Quality? | chat: configured purpose of Inward Quality |
| 1149 | How many Inward Quality today? | count: Inward Quality; date today; use live rows |
| 1150 | How many Inward Quality yesterday? | count: Inward Quality; date yesterday; use live rows |
| 1151 | How many Inward Quality this month? | count: Inward Quality; date this month; use live rows |
| 1152 | How many Inward Quality last month? | count: Inward Quality; date last month; use live rows |
| 1153 | Show me Inward Quality today? | list: Inward Quality; date today; use live rows |
| 1154 | Show me Inward Quality yesterday? | list: Inward Quality; date yesterday; use live rows |
| 1155 | Show me Inward Quality this month? | list: Inward Quality; date this month; use live rows |
| 1156 | Show me Inward Quality last month? | list: Inward Quality; date last month; use live rows |
| 1157 | Are there any new Inward Quality today? | list: Inward Quality; date today; use live rows |
| 1158 | Are there any new Inward Quality yesterday? | list: Inward Quality; date yesterday; use live rows |
| 1159 | Are there any new Inward Quality this month? | list: Inward Quality; date this month; use live rows |
| 1160 | Are there any new Inward Quality last month? | list: Inward Quality; date last month; use live rows |
| 1161 | Show pending Inward Quality | list: Inward Quality; pending status |
| 1162 | List all Inward Quality | list: Inward Quality; all saved dates |
| 1163 | What is the total amount of Inward Quality this month? | total: Inward Quality; only verified amounts, if available |
| 1164 | Find records for ABB in Inward Quality | search/list: Inward Quality; exact supplied party filter |
| 1165 | Where do I enter a new Inward Quality? | chat: offer entry for Inward Quality; require existing create permission |
| 1166 | How do I create Inward Quality? | chat: guide the existing form and validation |
| 1167 | Prepare a new Inward Quality form | draft: open an unsaved authorized form; no guessed values |
| 1168 | What fields are in Inward Quality? | chat: configured fields for Inward Quality |
| 1169 | What tabs are in Inward Quality? | chat: configured sections for Inward Quality |
| 1170 | What can I fetch into Inward Quality? | chat: configured Fetch sources for Inward Quality |
| 1171 | Take me to Outsource Issue DC | navigate: Outsource Issue DC |
| 1172 | Could you open Outsource Issue DC? | navigate: Outsource Issue DC |
| 1173 | Where is Outsource Issue DC? | chat: exact configured menu path for Outsource Issue DC |
| 1174 | What is Outsource Issue DC? | chat: configured purpose of Outsource Issue DC |
| 1175 | How many Outsource Issue DC today? | count: Outsource Issue DC; date today; use live rows |
| 1176 | How many Outsource Issue DC yesterday? | count: Outsource Issue DC; date yesterday; use live rows |
| 1177 | How many Outsource Issue DC this month? | count: Outsource Issue DC; date this month; use live rows |
| 1178 | How many Outsource Issue DC last month? | count: Outsource Issue DC; date last month; use live rows |
| 1179 | Show me Outsource Issue DC today? | list: Outsource Issue DC; date today; use live rows |
| 1180 | Show me Outsource Issue DC yesterday? | list: Outsource Issue DC; date yesterday; use live rows |
| 1181 | Show me Outsource Issue DC this month? | list: Outsource Issue DC; date this month; use live rows |
| 1182 | Show me Outsource Issue DC last month? | list: Outsource Issue DC; date last month; use live rows |
| 1183 | Are there any new Outsource Issue DC today? | list: Outsource Issue DC; date today; use live rows |
| 1184 | Are there any new Outsource Issue DC yesterday? | list: Outsource Issue DC; date yesterday; use live rows |
| 1185 | Are there any new Outsource Issue DC this month? | list: Outsource Issue DC; date this month; use live rows |
| 1186 | Are there any new Outsource Issue DC last month? | list: Outsource Issue DC; date last month; use live rows |
| 1187 | Show pending Outsource Issue DC | list: Outsource Issue DC; pending status |
| 1188 | List all Outsource Issue DC | list: Outsource Issue DC; all saved dates |
| 1189 | What is the total amount of Outsource Issue DC this month? | total: Outsource Issue DC; only verified amounts, if available |
| 1190 | Find records for ABB in Outsource Issue DC | search/list: Outsource Issue DC; exact supplied party filter |
| 1191 | Where do I enter a new Outsource Issue DC? | chat: offer entry for Outsource Issue DC; require existing create permission |
| 1192 | How do I create Outsource Issue DC? | chat: guide the existing form and validation |
| 1193 | Prepare a new Outsource Issue DC form | draft: open an unsaved authorized form; no guessed values |
| 1194 | What fields are in Outsource Issue DC? | chat: configured fields for Outsource Issue DC |
| 1195 | What tabs are in Outsource Issue DC? | chat: configured sections for Outsource Issue DC |
| 1196 | What can I fetch into Outsource Issue DC? | chat: configured Fetch sources for Outsource Issue DC |
| 1197 | What comes next after Outsource Issue DC? | chat: configured next stages, subject to verified status |
| 1198 | Take me to Job Work Inward | navigate: Job Work Inward |
| 1199 | Could you open Job Work Inward? | navigate: Job Work Inward |
| 1200 | Where is Job Work Inward? | chat: exact configured menu path for Job Work Inward |
| 1201 | What is Job Work Inward? | chat: configured purpose of Job Work Inward |
| 1202 | How many Job Work Inward today? | count: Job Work Inward; date today; use live rows |
| 1203 | How many Job Work Inward yesterday? | count: Job Work Inward; date yesterday; use live rows |
| 1204 | How many Job Work Inward this month? | count: Job Work Inward; date this month; use live rows |
| 1205 | How many Job Work Inward last month? | count: Job Work Inward; date last month; use live rows |
| 1206 | Show me Job Work Inward today? | list: Job Work Inward; date today; use live rows |
| 1207 | Show me Job Work Inward yesterday? | list: Job Work Inward; date yesterday; use live rows |
| 1208 | Show me Job Work Inward this month? | list: Job Work Inward; date this month; use live rows |
| 1209 | Show me Job Work Inward last month? | list: Job Work Inward; date last month; use live rows |
| 1210 | Are there any new Job Work Inward today? | list: Job Work Inward; date today; use live rows |
| 1211 | Are there any new Job Work Inward yesterday? | list: Job Work Inward; date yesterday; use live rows |
| 1212 | Are there any new Job Work Inward this month? | list: Job Work Inward; date this month; use live rows |
| 1213 | Are there any new Job Work Inward last month? | list: Job Work Inward; date last month; use live rows |
| 1214 | Show pending Job Work Inward | list: Job Work Inward; pending status |
| 1215 | List all Job Work Inward | list: Job Work Inward; all saved dates |
| 1216 | What is the total amount of Job Work Inward this month? | total: Job Work Inward; only verified amounts, if available |
| 1217 | Find records for ABB in Job Work Inward | search/list: Job Work Inward; exact supplied party filter |
| 1218 | Where do I enter a new Job Work Inward? | chat: offer entry for Job Work Inward; require existing create permission |
| 1219 | How do I create Job Work Inward? | chat: guide the existing form and validation |
| 1220 | Prepare a new Job Work Inward form | draft: open an unsaved authorized form; no guessed values |
| 1221 | What fields are in Job Work Inward? | chat: configured fields for Job Work Inward |
| 1222 | What tabs are in Job Work Inward? | chat: configured sections for Job Work Inward |
| 1223 | What comes next after Job Work Inward? | chat: configured next stages, subject to verified status |
| 1224 | Take me to Job Work Return DC | navigate: Job Work Return DC |
| 1225 | Could you open Job Work Return DC? | navigate: Job Work Return DC |
| 1226 | Where is Job Work Return DC? | chat: exact configured menu path for Job Work Return DC |
| 1227 | What is Job Work Return DC? | chat: configured purpose of Job Work Return DC |
| 1228 | How many Job Work Return DC today? | count: Job Work Return DC; date today; use live rows |
| 1229 | How many Job Work Return DC yesterday? | count: Job Work Return DC; date yesterday; use live rows |
| 1230 | How many Job Work Return DC this month? | count: Job Work Return DC; date this month; use live rows |
| 1231 | How many Job Work Return DC last month? | count: Job Work Return DC; date last month; use live rows |
| 1232 | Show me Job Work Return DC today? | list: Job Work Return DC; date today; use live rows |
| 1233 | Show me Job Work Return DC yesterday? | list: Job Work Return DC; date yesterday; use live rows |
| 1234 | Show me Job Work Return DC this month? | list: Job Work Return DC; date this month; use live rows |
| 1235 | Show me Job Work Return DC last month? | list: Job Work Return DC; date last month; use live rows |
| 1236 | Are there any new Job Work Return DC today? | list: Job Work Return DC; date today; use live rows |
| 1237 | Are there any new Job Work Return DC yesterday? | list: Job Work Return DC; date yesterday; use live rows |
| 1238 | Are there any new Job Work Return DC this month? | list: Job Work Return DC; date this month; use live rows |
| 1239 | Are there any new Job Work Return DC last month? | list: Job Work Return DC; date last month; use live rows |
| 1240 | Show pending Job Work Return DC | list: Job Work Return DC; pending status |
| 1241 | List all Job Work Return DC | list: Job Work Return DC; all saved dates |
| 1242 | What is the total amount of Job Work Return DC this month? | total: Job Work Return DC; only verified amounts, if available |
| 1243 | Find records for ABB in Job Work Return DC | search/list: Job Work Return DC; exact supplied party filter |
| 1244 | Where do I enter a new Job Work Return DC? | chat: offer entry for Job Work Return DC; require existing create permission |
| 1245 | How do I create Job Work Return DC? | chat: guide the existing form and validation |
| 1246 | Prepare a new Job Work Return DC form | draft: open an unsaved authorized form; no guessed values |
| 1247 | What fields are in Job Work Return DC? | chat: configured fields for Job Work Return DC |
| 1248 | What tabs are in Job Work Return DC? | chat: configured sections for Job Work Return DC |
| 1249 | What can I fetch into Job Work Return DC? | chat: configured Fetch sources for Job Work Return DC |
| 1250 | What comes next after Job Work Return DC? | chat: configured next stages, subject to verified status |
| 1251 | Take me to Outsource Receipt | navigate: Outsource Receipt |
| 1252 | Could you open Outsource Receipt? | navigate: Outsource Receipt |
| 1253 | Where is Outsource Receipt? | chat: exact configured menu path for Outsource Receipt |
| 1254 | What is Outsource Receipt? | chat: configured purpose of Outsource Receipt |
| 1255 | How many Outsource Receipt today? | count: Outsource Receipt; date today; use live rows |
| 1256 | How many Outsource Receipt yesterday? | count: Outsource Receipt; date yesterday; use live rows |
| 1257 | How many Outsource Receipt this month? | count: Outsource Receipt; date this month; use live rows |
| 1258 | How many Outsource Receipt last month? | count: Outsource Receipt; date last month; use live rows |
| 1259 | Show me Outsource Receipt today? | list: Outsource Receipt; date today; use live rows |
| 1260 | Show me Outsource Receipt yesterday? | list: Outsource Receipt; date yesterday; use live rows |
| 1261 | Show me Outsource Receipt this month? | list: Outsource Receipt; date this month; use live rows |
| 1262 | Show me Outsource Receipt last month? | list: Outsource Receipt; date last month; use live rows |
| 1263 | Are there any new Outsource Receipt today? | list: Outsource Receipt; date today; use live rows |
| 1264 | Are there any new Outsource Receipt yesterday? | list: Outsource Receipt; date yesterday; use live rows |
| 1265 | Are there any new Outsource Receipt this month? | list: Outsource Receipt; date this month; use live rows |
| 1266 | Are there any new Outsource Receipt last month? | list: Outsource Receipt; date last month; use live rows |
| 1267 | Show pending Outsource Receipt | list: Outsource Receipt; pending status |
| 1268 | List all Outsource Receipt | list: Outsource Receipt; all saved dates |
| 1269 | What is the total amount of Outsource Receipt this month? | total: Outsource Receipt; only verified amounts, if available |
| 1270 | Find records for ABB in Outsource Receipt | search/list: Outsource Receipt; exact supplied party filter |
| 1271 | Where do I enter a new Outsource Receipt? | chat: offer entry for Outsource Receipt; require existing create permission |
| 1272 | How do I create Outsource Receipt? | chat: guide the existing form and validation |
| 1273 | Prepare a new Outsource Receipt form | draft: open an unsaved authorized form; no guessed values |
| 1274 | What fields are in Outsource Receipt? | chat: configured fields for Outsource Receipt |
| 1275 | What tabs are in Outsource Receipt? | chat: configured sections for Outsource Receipt |
| 1276 | What can I fetch into Outsource Receipt? | chat: configured Fetch sources for Outsource Receipt |
| 1277 | What comes next after Outsource Receipt? | chat: configured next stages, subject to verified status |
| 1278 | Take me to Material Request | navigate: Material Request |
| 1279 | Could you open Material Request? | navigate: Material Request |
| 1280 | Where is Material Request? | chat: exact configured menu path for Material Request |
| 1281 | What is Material Request? | chat: configured purpose of Material Request |
| 1282 | How many Material Request today? | count: Material Request; date today; use live rows |
| 1283 | How many Material Request yesterday? | count: Material Request; date yesterday; use live rows |
| 1284 | How many Material Request this month? | count: Material Request; date this month; use live rows |
| 1285 | How many Material Request last month? | count: Material Request; date last month; use live rows |
| 1286 | Show me Material Request today? | list: Material Request; date today; use live rows |
| 1287 | Show me Material Request yesterday? | list: Material Request; date yesterday; use live rows |
| 1288 | Show me Material Request this month? | list: Material Request; date this month; use live rows |
| 1289 | Show me Material Request last month? | list: Material Request; date last month; use live rows |
| 1290 | Are there any new Material Request today? | list: Material Request; date today; use live rows |
| 1291 | Are there any new Material Request yesterday? | list: Material Request; date yesterday; use live rows |
| 1292 | Are there any new Material Request this month? | list: Material Request; date this month; use live rows |
| 1293 | Are there any new Material Request last month? | list: Material Request; date last month; use live rows |
| 1294 | Show pending Material Request | list: Material Request; pending status |
| 1295 | List all Material Request | list: Material Request; all saved dates |
| 1296 | What is the total amount of Material Request this month? | total: Material Request; only verified amounts, if available |
| 1297 | Find records for ABB in Material Request | search/list: Material Request; exact supplied party filter |
| 1298 | Where do I enter a new Material Request? | chat: offer entry for Material Request; require existing create permission |
| 1299 | How do I create Material Request? | chat: guide the existing form and validation |
| 1300 | Prepare a new Material Request form | draft: open an unsaved authorized form; no guessed values |
| 1301 | What fields are in Material Request? | chat: configured fields for Material Request |
| 1302 | What tabs are in Material Request? | chat: configured sections for Material Request |
| 1303 | What can I fetch into Material Request? | chat: configured Fetch sources for Material Request |
| 1304 | What comes next after Material Request? | chat: configured next stages, subject to verified status |
| 1305 | Take me to Route Cards | navigate: Route Cards |
| 1306 | Could you open Route Cards? | navigate: Route Cards |
| 1307 | Where is Route Cards? | chat: exact configured menu path for Route Cards |
| 1308 | What is Route Cards? | chat: configured purpose of Route Cards |
| 1309 | How many Route Cards today? | count: Route Cards; date today; use live rows |
| 1310 | How many Route Cards yesterday? | count: Route Cards; date yesterday; use live rows |
| 1311 | How many Route Cards this month? | count: Route Cards; date this month; use live rows |
| 1312 | How many Route Cards last month? | count: Route Cards; date last month; use live rows |
| 1313 | Show me Route Cards today? | list: Route Cards; date today; use live rows |
| 1314 | Show me Route Cards yesterday? | list: Route Cards; date yesterday; use live rows |
| 1315 | Show me Route Cards this month? | list: Route Cards; date this month; use live rows |
| 1316 | Show me Route Cards last month? | list: Route Cards; date last month; use live rows |
| 1317 | Are there any new Route Cards today? | list: Route Cards; date today; use live rows |
| 1318 | Are there any new Route Cards yesterday? | list: Route Cards; date yesterday; use live rows |
| 1319 | Are there any new Route Cards this month? | list: Route Cards; date this month; use live rows |
| 1320 | Are there any new Route Cards last month? | list: Route Cards; date last month; use live rows |
| 1321 | Show pending Route Cards | list: Route Cards; pending status |
| 1322 | List all Route Cards | list: Route Cards; all saved dates |
| 1323 | What is the total amount of Route Cards this month? | total: Route Cards; only verified amounts, if available |
| 1324 | Find records for ABB in Route Cards | search/list: Route Cards; exact supplied party filter |
| 1325 | Where do I enter a new Route Cards? | chat: offer entry for Route Cards; require existing create permission |
| 1326 | How do I create Route Cards? | chat: guide the existing form and validation |
| 1327 | Prepare a new Route Cards form | draft: open an unsaved authorized form; no guessed values |
| 1328 | What fields are in Route Cards? | chat: configured fields for Route Cards |
| 1329 | What tabs are in Route Cards? | chat: configured sections for Route Cards |
| 1330 | What can I fetch into Route Cards? | chat: configured Fetch sources for Route Cards |
| 1331 | What comes next after Route Cards? | chat: configured next stages, subject to verified status |
| 1332 | Take me to Rejection Note | navigate: Rejection Note |
| 1333 | Could you open Rejection Note? | navigate: Rejection Note |
| 1334 | Where is Rejection Note? | chat: exact configured menu path for Rejection Note |
| 1335 | What is Rejection Note? | chat: configured purpose of Rejection Note |
| 1336 | How many Rejection Note today? | count: Rejection Note; date today; use live rows |
| 1337 | How many Rejection Note yesterday? | count: Rejection Note; date yesterday; use live rows |
| 1338 | How many Rejection Note this month? | count: Rejection Note; date this month; use live rows |
| 1339 | How many Rejection Note last month? | count: Rejection Note; date last month; use live rows |
| 1340 | Show me Rejection Note today? | list: Rejection Note; date today; use live rows |
| 1341 | Show me Rejection Note yesterday? | list: Rejection Note; date yesterday; use live rows |
| 1342 | Show me Rejection Note this month? | list: Rejection Note; date this month; use live rows |
| 1343 | Show me Rejection Note last month? | list: Rejection Note; date last month; use live rows |
| 1344 | Are there any new Rejection Note today? | list: Rejection Note; date today; use live rows |
| 1345 | Are there any new Rejection Note yesterday? | list: Rejection Note; date yesterday; use live rows |
| 1346 | Are there any new Rejection Note this month? | list: Rejection Note; date this month; use live rows |
| 1347 | Are there any new Rejection Note last month? | list: Rejection Note; date last month; use live rows |
| 1348 | Show pending Rejection Note | list: Rejection Note; pending status |
| 1349 | List all Rejection Note | list: Rejection Note; all saved dates |
| 1350 | What is the total amount of Rejection Note this month? | total: Rejection Note; only verified amounts, if available |
| 1351 | Find records for ABB in Rejection Note | search/list: Rejection Note; exact supplied party filter |
| 1352 | Where do I enter a new Rejection Note? | chat: offer entry for Rejection Note; require existing create permission |
| 1353 | How do I create Rejection Note? | chat: guide the existing form and validation |
| 1354 | Prepare a new Rejection Note form | draft: open an unsaved authorized form; no guessed values |
| 1355 | What fields are in Rejection Note? | chat: configured fields for Rejection Note |
| 1356 | What tabs are in Rejection Note? | chat: configured sections for Rejection Note |
| 1357 | Take me to Vendor Payments | navigate: Vendor Payments |
| 1358 | Could you open Vendor Payments? | navigate: Vendor Payments |
| 1359 | Where is Vendor Payments? | chat: exact configured menu path for Vendor Payments |
| 1360 | What is Vendor Payments? | chat: configured purpose of Vendor Payments |
| 1361 | Take me to Procurement Planning | navigate: Procurement Planning |
| 1362 | Could you open Procurement Planning? | navigate: Procurement Planning |
| 1363 | Where is Procurement Planning? | chat: exact configured menu path for Procurement Planning |
| 1364 | What is Procurement Planning? | chat: configured purpose of Procurement Planning |
| 1365 | How many Procurement Planning today? | count: Procurement Planning; date today; use live rows |
| 1366 | How many Procurement Planning yesterday? | count: Procurement Planning; date yesterday; use live rows |
| 1367 | How many Procurement Planning this month? | count: Procurement Planning; date this month; use live rows |
| 1368 | How many Procurement Planning last month? | count: Procurement Planning; date last month; use live rows |
| 1369 | Show me Procurement Planning today? | list: Procurement Planning; date today; use live rows |
| 1370 | Show me Procurement Planning yesterday? | list: Procurement Planning; date yesterday; use live rows |
| 1371 | Show me Procurement Planning this month? | list: Procurement Planning; date this month; use live rows |
| 1372 | Show me Procurement Planning last month? | list: Procurement Planning; date last month; use live rows |
| 1373 | Are there any new Procurement Planning today? | list: Procurement Planning; date today; use live rows |
| 1374 | Are there any new Procurement Planning yesterday? | list: Procurement Planning; date yesterday; use live rows |
| 1375 | Are there any new Procurement Planning this month? | list: Procurement Planning; date this month; use live rows |
| 1376 | Are there any new Procurement Planning last month? | list: Procurement Planning; date last month; use live rows |
| 1377 | Show pending Procurement Planning | list: Procurement Planning; pending status |
| 1378 | List all Procurement Planning | list: Procurement Planning; all saved dates |
| 1379 | What is the total amount of Procurement Planning this month? | total: Procurement Planning; only verified amounts, if available |
| 1380 | Find records for ABB in Procurement Planning | search/list: Procurement Planning; exact supplied party filter |
| 1381 | Where do I enter a new Procurement Planning? | chat: offer entry for Procurement Planning; require existing create permission |
| 1382 | How do I create Procurement Planning? | chat: guide the existing form and validation |
| 1383 | Prepare a new Procurement Planning form | draft: open an unsaved authorized form; no guessed values |
| 1384 | What fields are in Procurement Planning? | chat: configured fields for Procurement Planning |
| 1385 | What tabs are in Procurement Planning? | chat: configured sections for Procurement Planning |
| 1386 | What can I fetch into Procurement Planning? | chat: configured Fetch sources for Procurement Planning |
| 1387 | What comes next after Procurement Planning? | chat: configured next stages, subject to verified status |
| 1388 | Take me to Procurement Schedule | navigate: Procurement Schedule |
| 1389 | Could you open Procurement Schedule? | navigate: Procurement Schedule |
| 1390 | Where is Procurement Schedule? | chat: exact configured menu path for Procurement Schedule |
| 1391 | What is Procurement Schedule? | chat: configured purpose of Procurement Schedule |
| 1392 | How many Procurement Schedule today? | count: Procurement Schedule; date today; use live rows |
| 1393 | How many Procurement Schedule yesterday? | count: Procurement Schedule; date yesterday; use live rows |
| 1394 | How many Procurement Schedule this month? | count: Procurement Schedule; date this month; use live rows |
| 1395 | How many Procurement Schedule last month? | count: Procurement Schedule; date last month; use live rows |
| 1396 | Show me Procurement Schedule today? | list: Procurement Schedule; date today; use live rows |
| 1397 | Show me Procurement Schedule yesterday? | list: Procurement Schedule; date yesterday; use live rows |
| 1398 | Show me Procurement Schedule this month? | list: Procurement Schedule; date this month; use live rows |
| 1399 | Show me Procurement Schedule last month? | list: Procurement Schedule; date last month; use live rows |
| 1400 | Are there any new Procurement Schedule today? | list: Procurement Schedule; date today; use live rows |
| 1401 | Are there any new Procurement Schedule yesterday? | list: Procurement Schedule; date yesterday; use live rows |
| 1402 | Are there any new Procurement Schedule this month? | list: Procurement Schedule; date this month; use live rows |
| 1403 | Are there any new Procurement Schedule last month? | list: Procurement Schedule; date last month; use live rows |
| 1404 | Show pending Procurement Schedule | list: Procurement Schedule; pending status |
| 1405 | List all Procurement Schedule | list: Procurement Schedule; all saved dates |
| 1406 | What is the total amount of Procurement Schedule this month? | total: Procurement Schedule; only verified amounts, if available |
| 1407 | Find records for ABB in Procurement Schedule | search/list: Procurement Schedule; exact supplied party filter |
| 1408 | Where do I enter a new Procurement Schedule? | chat: offer entry for Procurement Schedule; require existing create permission |
| 1409 | How do I create Procurement Schedule? | chat: guide the existing form and validation |
| 1410 | Prepare a new Procurement Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1411 | What fields are in Procurement Schedule? | chat: configured fields for Procurement Schedule |
| 1412 | What tabs are in Procurement Schedule? | chat: configured sections for Procurement Schedule |
| 1413 | What can I fetch into Procurement Schedule? | chat: configured Fetch sources for Procurement Schedule |
| 1414 | What comes next after Procurement Schedule? | chat: configured next stages, subject to verified status |
| 1415 | Take me to Production Schedule | navigate: Production Schedule |
| 1416 | Could you open Production Schedule? | navigate: Production Schedule |
| 1417 | Where is Production Schedule? | chat: exact configured menu path for Production Schedule |
| 1418 | What is Production Schedule? | chat: configured purpose of Production Schedule |
| 1419 | How many Production Schedule today? | count: Production Schedule; date today; use live rows |
| 1420 | How many Production Schedule yesterday? | count: Production Schedule; date yesterday; use live rows |
| 1421 | How many Production Schedule this month? | count: Production Schedule; date this month; use live rows |
| 1422 | How many Production Schedule last month? | count: Production Schedule; date last month; use live rows |
| 1423 | Show me Production Schedule today? | list: Production Schedule; date today; use live rows |
| 1424 | Show me Production Schedule yesterday? | list: Production Schedule; date yesterday; use live rows |
| 1425 | Show me Production Schedule this month? | list: Production Schedule; date this month; use live rows |
| 1426 | Show me Production Schedule last month? | list: Production Schedule; date last month; use live rows |
| 1427 | Are there any new Production Schedule today? | list: Production Schedule; date today; use live rows |
| 1428 | Are there any new Production Schedule yesterday? | list: Production Schedule; date yesterday; use live rows |
| 1429 | Are there any new Production Schedule this month? | list: Production Schedule; date this month; use live rows |
| 1430 | Are there any new Production Schedule last month? | list: Production Schedule; date last month; use live rows |
| 1431 | Show pending Production Schedule | list: Production Schedule; pending status |
| 1432 | List all Production Schedule | list: Production Schedule; all saved dates |
| 1433 | What is the total amount of Production Schedule this month? | total: Production Schedule; only verified amounts, if available |
| 1434 | Find records for ABB in Production Schedule | search/list: Production Schedule; exact supplied party filter |
| 1435 | Where do I enter a new Production Schedule? | chat: offer entry for Production Schedule; require existing create permission |
| 1436 | How do I create Production Schedule? | chat: guide the existing form and validation |
| 1437 | Prepare a new Production Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1438 | What fields are in Production Schedule? | chat: configured fields for Production Schedule |
| 1439 | What tabs are in Production Schedule? | chat: configured sections for Production Schedule |
| 1440 | What can I fetch into Production Schedule? | chat: configured Fetch sources for Production Schedule |
| 1441 | What comes next after Production Schedule? | chat: configured next stages, subject to verified status |
| 1442 | Take me to Dispatch Schedule | navigate: Dispatch Schedule |
| 1443 | Could you open Dispatch Schedule? | navigate: Dispatch Schedule |
| 1444 | Where is Dispatch Schedule? | chat: exact configured menu path for Dispatch Schedule |
| 1445 | What is Dispatch Schedule? | chat: configured purpose of Dispatch Schedule |
| 1446 | How many Dispatch Schedule today? | count: Dispatch Schedule; date today; use live rows |
| 1447 | How many Dispatch Schedule yesterday? | count: Dispatch Schedule; date yesterday; use live rows |
| 1448 | How many Dispatch Schedule this month? | count: Dispatch Schedule; date this month; use live rows |
| 1449 | How many Dispatch Schedule last month? | count: Dispatch Schedule; date last month; use live rows |
| 1450 | Show me Dispatch Schedule today? | list: Dispatch Schedule; date today; use live rows |
| 1451 | Show me Dispatch Schedule yesterday? | list: Dispatch Schedule; date yesterday; use live rows |
| 1452 | Show me Dispatch Schedule this month? | list: Dispatch Schedule; date this month; use live rows |
| 1453 | Show me Dispatch Schedule last month? | list: Dispatch Schedule; date last month; use live rows |
| 1454 | Are there any new Dispatch Schedule today? | list: Dispatch Schedule; date today; use live rows |
| 1455 | Are there any new Dispatch Schedule yesterday? | list: Dispatch Schedule; date yesterday; use live rows |
| 1456 | Are there any new Dispatch Schedule this month? | list: Dispatch Schedule; date this month; use live rows |
| 1457 | Are there any new Dispatch Schedule last month? | list: Dispatch Schedule; date last month; use live rows |
| 1458 | Show pending Dispatch Schedule | list: Dispatch Schedule; pending status |
| 1459 | List all Dispatch Schedule | list: Dispatch Schedule; all saved dates |
| 1460 | What is the total amount of Dispatch Schedule this month? | total: Dispatch Schedule; only verified amounts, if available |
| 1461 | Find records for ABB in Dispatch Schedule | search/list: Dispatch Schedule; exact supplied party filter |
| 1462 | Where do I enter a new Dispatch Schedule? | chat: offer entry for Dispatch Schedule; require existing create permission |
| 1463 | How do I create Dispatch Schedule? | chat: guide the existing form and validation |
| 1464 | Prepare a new Dispatch Schedule form | draft: open an unsaved authorized form; no guessed values |
| 1465 | What fields are in Dispatch Schedule? | chat: configured fields for Dispatch Schedule |
| 1466 | What tabs are in Dispatch Schedule? | chat: configured sections for Dispatch Schedule |
| 1467 | What can I fetch into Dispatch Schedule? | chat: configured Fetch sources for Dispatch Schedule |
| 1468 | What comes next after Dispatch Schedule? | chat: configured next stages, subject to verified status |
| 1469 | Take me to Project Planning | navigate: Project Planning |
| 1470 | Could you open Project Planning? | navigate: Project Planning |
| 1471 | Where is Project Planning? | chat: exact configured menu path for Project Planning |
| 1472 | What is Project Planning? | chat: configured purpose of Project Planning |
| 1473 | How many Project Planning today? | count: Project Planning; date today; use live rows |
| 1474 | How many Project Planning yesterday? | count: Project Planning; date yesterday; use live rows |
| 1475 | How many Project Planning this month? | count: Project Planning; date this month; use live rows |
| 1476 | How many Project Planning last month? | count: Project Planning; date last month; use live rows |
| 1477 | Show me Project Planning today? | list: Project Planning; date today; use live rows |
| 1478 | Show me Project Planning yesterday? | list: Project Planning; date yesterday; use live rows |
| 1479 | Show me Project Planning this month? | list: Project Planning; date this month; use live rows |
| 1480 | Show me Project Planning last month? | list: Project Planning; date last month; use live rows |
| 1481 | Are there any new Project Planning today? | list: Project Planning; date today; use live rows |
| 1482 | Are there any new Project Planning yesterday? | list: Project Planning; date yesterday; use live rows |
| 1483 | Are there any new Project Planning this month? | list: Project Planning; date this month; use live rows |
| 1484 | Are there any new Project Planning last month? | list: Project Planning; date last month; use live rows |
| 1485 | Show pending Project Planning | list: Project Planning; pending status |
| 1486 | List all Project Planning | list: Project Planning; all saved dates |
| 1487 | What is the total amount of Project Planning this month? | total: Project Planning; only verified amounts, if available |
| 1488 | Find records for ABB in Project Planning | search/list: Project Planning; exact supplied party filter |
| 1489 | Where do I enter a new Project Planning? | chat: offer entry for Project Planning; require existing create permission |
| 1490 | How do I create Project Planning? | chat: guide the existing form and validation |
| 1491 | Prepare a new Project Planning form | draft: open an unsaved authorized form; no guessed values |
| 1492 | What fields are in Project Planning? | chat: configured fields for Project Planning |
| 1493 | What tabs are in Project Planning? | chat: configured sections for Project Planning |
| 1494 | What can I fetch into Project Planning? | chat: configured Fetch sources for Project Planning |
| 1495 | What comes next after Project Planning? | chat: configured next stages, subject to verified status |
| 1496 | Take me to Pick Slip | navigate: Pick Slip |
| 1497 | Could you open Pick Slip? | navigate: Pick Slip |
| 1498 | Where is Pick Slip? | chat: exact configured menu path for Pick Slip |
| 1499 | What is Pick Slip? | chat: configured purpose of Pick Slip |
| 1500 | How many Pick Slip today? | count: Pick Slip; date today; use live rows |
| 1501 | How many Pick Slip yesterday? | count: Pick Slip; date yesterday; use live rows |
| 1502 | How many Pick Slip this month? | count: Pick Slip; date this month; use live rows |
| 1503 | How many Pick Slip last month? | count: Pick Slip; date last month; use live rows |
| 1504 | Show me Pick Slip today? | list: Pick Slip; date today; use live rows |
| 1505 | Show me Pick Slip yesterday? | list: Pick Slip; date yesterday; use live rows |
| 1506 | Show me Pick Slip this month? | list: Pick Slip; date this month; use live rows |
| 1507 | Show me Pick Slip last month? | list: Pick Slip; date last month; use live rows |
| 1508 | Are there any new Pick Slip today? | list: Pick Slip; date today; use live rows |
| 1509 | Are there any new Pick Slip yesterday? | list: Pick Slip; date yesterday; use live rows |
| 1510 | Are there any new Pick Slip this month? | list: Pick Slip; date this month; use live rows |
| 1511 | Are there any new Pick Slip last month? | list: Pick Slip; date last month; use live rows |
| 1512 | Show pending Pick Slip | list: Pick Slip; pending status |
| 1513 | List all Pick Slip | list: Pick Slip; all saved dates |
| 1514 | What is the total amount of Pick Slip this month? | total: Pick Slip; only verified amounts, if available |
| 1515 | Find records for ABB in Pick Slip | search/list: Pick Slip; exact supplied party filter |
| 1516 | Where do I enter a new Pick Slip? | chat: offer entry for Pick Slip; require existing create permission |
| 1517 | How do I create Pick Slip? | chat: guide the existing form and validation |
| 1518 | Prepare a new Pick Slip form | draft: open an unsaved authorized form; no guessed values |
| 1519 | What fields are in Pick Slip? | chat: configured fields for Pick Slip |
| 1520 | What tabs are in Pick Slip? | chat: configured sections for Pick Slip |
| 1521 | What can I fetch into Pick Slip? | chat: configured Fetch sources for Pick Slip |
| 1522 | What comes next after Pick Slip? | chat: configured next stages, subject to verified status |
| 1523 | Take me to Put Away | navigate: Put Away |
| 1524 | Could you open Put Away? | navigate: Put Away |
| 1525 | Where is Put Away? | chat: exact configured menu path for Put Away |
| 1526 | What is Put Away? | chat: configured purpose of Put Away |
| 1527 | How many Put Away today? | count: Put Away; date today; use live rows |
| 1528 | How many Put Away yesterday? | count: Put Away; date yesterday; use live rows |
| 1529 | How many Put Away this month? | count: Put Away; date this month; use live rows |
| 1530 | How many Put Away last month? | count: Put Away; date last month; use live rows |
| 1531 | Show me Put Away today? | list: Put Away; date today; use live rows |
| 1532 | Show me Put Away yesterday? | list: Put Away; date yesterday; use live rows |
| 1533 | Show me Put Away this month? | list: Put Away; date this month; use live rows |
| 1534 | Show me Put Away last month? | list: Put Away; date last month; use live rows |
| 1535 | Are there any new Put Away today? | list: Put Away; date today; use live rows |
| 1536 | Are there any new Put Away yesterday? | list: Put Away; date yesterday; use live rows |
| 1537 | Are there any new Put Away this month? | list: Put Away; date this month; use live rows |
| 1538 | Are there any new Put Away last month? | list: Put Away; date last month; use live rows |
| 1539 | Show pending Put Away | list: Put Away; pending status |
| 1540 | List all Put Away | list: Put Away; all saved dates |
| 1541 | What is the total amount of Put Away this month? | total: Put Away; only verified amounts, if available |
| 1542 | Find records for ABB in Put Away | search/list: Put Away; exact supplied party filter |
| 1543 | Where do I enter a new Put Away? | chat: offer entry for Put Away; require existing create permission |
| 1544 | How do I create Put Away? | chat: guide the existing form and validation |
| 1545 | Prepare a new Put Away form | draft: open an unsaved authorized form; no guessed values |
| 1546 | What fields are in Put Away? | chat: configured fields for Put Away |
| 1547 | What tabs are in Put Away? | chat: configured sections for Put Away |
| 1548 | What can I fetch into Put Away? | chat: configured Fetch sources for Put Away |
| 1549 | Take me to In-process QC | navigate: In-process QC |
| 1550 | Could you open In-process QC? | navigate: In-process QC |
| 1551 | Where is In-process QC? | chat: exact configured menu path for In-process QC |
| 1552 | What is In-process QC? | chat: configured purpose of In-process QC |
| 1553 | How many In-process QC today? | count: In-process QC; date today; use live rows |
| 1554 | How many In-process QC yesterday? | count: In-process QC; date yesterday; use live rows |
| 1555 | How many In-process QC this month? | count: In-process QC; date this month; use live rows |
| 1556 | How many In-process QC last month? | count: In-process QC; date last month; use live rows |
| 1557 | Show me In-process QC today? | list: In-process QC; date today; use live rows |
| 1558 | Show me In-process QC yesterday? | list: In-process QC; date yesterday; use live rows |
| 1559 | Show me In-process QC this month? | list: In-process QC; date this month; use live rows |
| 1560 | Show me In-process QC last month? | list: In-process QC; date last month; use live rows |
| 1561 | Are there any new In-process QC today? | list: In-process QC; date today; use live rows |
| 1562 | Are there any new In-process QC yesterday? | list: In-process QC; date yesterday; use live rows |
| 1563 | Are there any new In-process QC this month? | list: In-process QC; date this month; use live rows |
| 1564 | Are there any new In-process QC last month? | list: In-process QC; date last month; use live rows |
| 1565 | Show pending In-process QC | list: In-process QC; pending status |
| 1566 | List all In-process QC | list: In-process QC; all saved dates |
| 1567 | What is the total amount of In-process QC this month? | total: In-process QC; only verified amounts, if available |
| 1568 | Find records for ABB in In-process QC | search/list: In-process QC; exact supplied party filter |
| 1569 | Where do I enter a new In-process QC? | chat: offer entry for In-process QC; require existing create permission |
| 1570 | How do I create In-process QC? | chat: guide the existing form and validation |
| 1571 | Prepare a new In-process QC form | draft: open an unsaved authorized form; no guessed values |
| 1572 | What fields are in In-process QC? | chat: configured fields for In-process QC |
| 1573 | What tabs are in In-process QC? | chat: configured sections for In-process QC |
| 1574 | What can I fetch into In-process QC? | chat: configured Fetch sources for In-process QC |
| 1575 | Take me to Job Work QC | navigate: Job Work QC |
| 1576 | Could you open Job Work QC? | navigate: Job Work QC |
| 1577 | Where is Job Work QC? | chat: exact configured menu path for Job Work QC |
| 1578 | What is Job Work QC? | chat: configured purpose of Job Work QC |
| 1579 | How many Job Work QC today? | count: Job Work QC; date today; use live rows |
| 1580 | How many Job Work QC yesterday? | count: Job Work QC; date yesterday; use live rows |
| 1581 | How many Job Work QC this month? | count: Job Work QC; date this month; use live rows |
| 1582 | How many Job Work QC last month? | count: Job Work QC; date last month; use live rows |
| 1583 | Show me Job Work QC today? | list: Job Work QC; date today; use live rows |
| 1584 | Show me Job Work QC yesterday? | list: Job Work QC; date yesterday; use live rows |
| 1585 | Show me Job Work QC this month? | list: Job Work QC; date this month; use live rows |
| 1586 | Show me Job Work QC last month? | list: Job Work QC; date last month; use live rows |
| 1587 | Are there any new Job Work QC today? | list: Job Work QC; date today; use live rows |
| 1588 | Are there any new Job Work QC yesterday? | list: Job Work QC; date yesterday; use live rows |
| 1589 | Are there any new Job Work QC this month? | list: Job Work QC; date this month; use live rows |
| 1590 | Are there any new Job Work QC last month? | list: Job Work QC; date last month; use live rows |
| 1591 | Show pending Job Work QC | list: Job Work QC; pending status |
| 1592 | List all Job Work QC | list: Job Work QC; all saved dates |
| 1593 | What is the total amount of Job Work QC this month? | total: Job Work QC; only verified amounts, if available |
| 1594 | Find records for ABB in Job Work QC | search/list: Job Work QC; exact supplied party filter |
| 1595 | Where do I enter a new Job Work QC? | chat: offer entry for Job Work QC; require existing create permission |
| 1596 | How do I create Job Work QC? | chat: guide the existing form and validation |
| 1597 | Prepare a new Job Work QC form | draft: open an unsaved authorized form; no guessed values |
| 1598 | What fields are in Job Work QC? | chat: configured fields for Job Work QC |
| 1599 | What tabs are in Job Work QC? | chat: configured sections for Job Work QC |
| 1600 | What can I fetch into Job Work QC? | chat: configured Fetch sources for Job Work QC |
| 1601 | Take me to Import Purchase | navigate: Import Purchase |
| 1602 | Could you open Import Purchase? | navigate: Import Purchase |
| 1603 | Where is Import Purchase? | chat: exact configured menu path for Import Purchase |
| 1604 | What is Import Purchase? | chat: configured purpose of Import Purchase |
| 1605 | How many Import Purchase today? | count: Import Purchase; date today; use live rows |
| 1606 | How many Import Purchase yesterday? | count: Import Purchase; date yesterday; use live rows |
| 1607 | How many Import Purchase this month? | count: Import Purchase; date this month; use live rows |
| 1608 | How many Import Purchase last month? | count: Import Purchase; date last month; use live rows |
| 1609 | Show me Import Purchase today? | list: Import Purchase; date today; use live rows |
| 1610 | Show me Import Purchase yesterday? | list: Import Purchase; date yesterday; use live rows |
| 1611 | Show me Import Purchase this month? | list: Import Purchase; date this month; use live rows |
| 1612 | Show me Import Purchase last month? | list: Import Purchase; date last month; use live rows |
| 1613 | Are there any new Import Purchase today? | list: Import Purchase; date today; use live rows |
| 1614 | Are there any new Import Purchase yesterday? | list: Import Purchase; date yesterday; use live rows |
| 1615 | Are there any new Import Purchase this month? | list: Import Purchase; date this month; use live rows |
| 1616 | Are there any new Import Purchase last month? | list: Import Purchase; date last month; use live rows |
| 1617 | Show pending Import Purchase | list: Import Purchase; pending status |
| 1618 | List all Import Purchase | list: Import Purchase; all saved dates |
| 1619 | What is the total amount of Import Purchase this month? | total: Import Purchase; only verified amounts, if available |
| 1620 | Find records for ABB in Import Purchase | search/list: Import Purchase; exact supplied party filter |
| 1621 | Where do I enter a new Import Purchase? | chat: offer entry for Import Purchase; require existing create permission |
| 1622 | How do I create Import Purchase? | chat: guide the existing form and validation |
| 1623 | Prepare a new Import Purchase form | draft: open an unsaved authorized form; no guessed values |
| 1624 | What fields are in Import Purchase? | chat: configured fields for Import Purchase |
| 1625 | What tabs are in Import Purchase? | chat: configured sections for Import Purchase |
| 1626 | What can I fetch into Import Purchase? | chat: configured Fetch sources for Import Purchase |
| 1627 | What comes next after Import Purchase? | chat: configured next stages, subject to verified status |
| 1628 | Take me to BOM-Based Work Order | navigate: BOM-Based Work Order |
| 1629 | Could you open BOM-Based Work Order? | navigate: BOM-Based Work Order |
| 1630 | Where is BOM-Based Work Order? | chat: exact configured menu path for BOM-Based Work Order |
| 1631 | What is BOM-Based Work Order? | chat: configured purpose of BOM-Based Work Order |
| 1632 | How many BOM-Based Work Order today? | count: BOM-Based Work Order; date today; use live rows |
| 1633 | How many BOM-Based Work Order yesterday? | count: BOM-Based Work Order; date yesterday; use live rows |
| 1634 | How many BOM-Based Work Order this month? | count: BOM-Based Work Order; date this month; use live rows |
| 1635 | How many BOM-Based Work Order last month? | count: BOM-Based Work Order; date last month; use live rows |
| 1636 | Show me BOM-Based Work Order today? | list: BOM-Based Work Order; date today; use live rows |
| 1637 | Show me BOM-Based Work Order yesterday? | list: BOM-Based Work Order; date yesterday; use live rows |
| 1638 | Show me BOM-Based Work Order this month? | list: BOM-Based Work Order; date this month; use live rows |
| 1639 | Show me BOM-Based Work Order last month? | list: BOM-Based Work Order; date last month; use live rows |
| 1640 | Are there any new BOM-Based Work Order today? | list: BOM-Based Work Order; date today; use live rows |
| 1641 | Are there any new BOM-Based Work Order yesterday? | list: BOM-Based Work Order; date yesterday; use live rows |
| 1642 | Are there any new BOM-Based Work Order this month? | list: BOM-Based Work Order; date this month; use live rows |
| 1643 | Are there any new BOM-Based Work Order last month? | list: BOM-Based Work Order; date last month; use live rows |
| 1644 | Show pending BOM-Based Work Order | list: BOM-Based Work Order; pending status |
| 1645 | List all BOM-Based Work Order | list: BOM-Based Work Order; all saved dates |
| 1646 | What is the total amount of BOM-Based Work Order this month? | total: BOM-Based Work Order; only verified amounts, if available |
| 1647 | Find records for ABB in BOM-Based Work Order | search/list: BOM-Based Work Order; exact supplied party filter |
| 1648 | Where do I enter a new BOM-Based Work Order? | chat: offer entry for BOM-Based Work Order; require existing create permission |
| 1649 | How do I create BOM-Based Work Order? | chat: guide the existing form and validation |
| 1650 | Prepare a new BOM-Based Work Order form | draft: open an unsaved authorized form; no guessed values |
| 1651 | What fields are in BOM-Based Work Order? | chat: configured fields for BOM-Based Work Order |
| 1652 | What tabs are in BOM-Based Work Order? | chat: configured sections for BOM-Based Work Order |
| 1653 | What comes next after BOM-Based Work Order? | chat: configured next stages, subject to verified status |
| 1654 | Take me to Input to Production | navigate: Input to Production |
| 1655 | Could you open Input to Production? | navigate: Input to Production |
| 1656 | Where is Input to Production? | chat: exact configured menu path for Input to Production |
| 1657 | What is Input to Production? | chat: configured purpose of Input to Production |
| 1658 | How many Input to Production today? | count: Input to Production; date today; use live rows |
| 1659 | How many Input to Production yesterday? | count: Input to Production; date yesterday; use live rows |
| 1660 | How many Input to Production this month? | count: Input to Production; date this month; use live rows |
| 1661 | How many Input to Production last month? | count: Input to Production; date last month; use live rows |
| 1662 | Show me Input to Production today? | list: Input to Production; date today; use live rows |
| 1663 | Show me Input to Production yesterday? | list: Input to Production; date yesterday; use live rows |
| 1664 | Show me Input to Production this month? | list: Input to Production; date this month; use live rows |
| 1665 | Show me Input to Production last month? | list: Input to Production; date last month; use live rows |
| 1666 | Are there any new Input to Production today? | list: Input to Production; date today; use live rows |
| 1667 | Are there any new Input to Production yesterday? | list: Input to Production; date yesterday; use live rows |
| 1668 | Are there any new Input to Production this month? | list: Input to Production; date this month; use live rows |
| 1669 | Are there any new Input to Production last month? | list: Input to Production; date last month; use live rows |
| 1670 | Show pending Input to Production | list: Input to Production; pending status |
| 1671 | List all Input to Production | list: Input to Production; all saved dates |
| 1672 | What is the total amount of Input to Production this month? | total: Input to Production; only verified amounts, if available |
| 1673 | Find records for ABB in Input to Production | search/list: Input to Production; exact supplied party filter |
| 1674 | Where do I enter a new Input to Production? | chat: offer entry for Input to Production; require existing create permission |
| 1675 | How do I create Input to Production? | chat: guide the existing form and validation |
| 1676 | Prepare a new Input to Production form | draft: open an unsaved authorized form; no guessed values |
| 1677 | What fields are in Input to Production? | chat: configured fields for Input to Production |
| 1678 | What tabs are in Input to Production? | chat: configured sections for Input to Production |
| 1679 | What can I fetch into Input to Production? | chat: configured Fetch sources for Input to Production |
| 1680 | What comes next after Input to Production? | chat: configured next stages, subject to verified status |
| 1681 | Take me to Stage Consumption | navigate: Stage Consumption |
| 1682 | Could you open Stage Consumption? | navigate: Stage Consumption |
| 1683 | Where is Stage Consumption? | chat: exact configured menu path for Stage Consumption |
| 1684 | What is Stage Consumption? | chat: configured purpose of Stage Consumption |
| 1685 | How many Stage Consumption today? | count: Stage Consumption; date today; use live rows |
| 1686 | How many Stage Consumption yesterday? | count: Stage Consumption; date yesterday; use live rows |
| 1687 | How many Stage Consumption this month? | count: Stage Consumption; date this month; use live rows |
| 1688 | How many Stage Consumption last month? | count: Stage Consumption; date last month; use live rows |
| 1689 | Show me Stage Consumption today? | list: Stage Consumption; date today; use live rows |
| 1690 | Show me Stage Consumption yesterday? | list: Stage Consumption; date yesterday; use live rows |
| 1691 | Show me Stage Consumption this month? | list: Stage Consumption; date this month; use live rows |
| 1692 | Show me Stage Consumption last month? | list: Stage Consumption; date last month; use live rows |
| 1693 | Are there any new Stage Consumption today? | list: Stage Consumption; date today; use live rows |
| 1694 | Are there any new Stage Consumption yesterday? | list: Stage Consumption; date yesterday; use live rows |
| 1695 | Are there any new Stage Consumption this month? | list: Stage Consumption; date this month; use live rows |
| 1696 | Are there any new Stage Consumption last month? | list: Stage Consumption; date last month; use live rows |
| 1697 | Show pending Stage Consumption | list: Stage Consumption; pending status |
| 1698 | List all Stage Consumption | list: Stage Consumption; all saved dates |
| 1699 | What is the total amount of Stage Consumption this month? | total: Stage Consumption; only verified amounts, if available |
| 1700 | Find records for ABB in Stage Consumption | search/list: Stage Consumption; exact supplied party filter |
| 1701 | Where do I enter a new Stage Consumption? | chat: offer entry for Stage Consumption; require existing create permission |
| 1702 | How do I create Stage Consumption? | chat: guide the existing form and validation |
| 1703 | Prepare a new Stage Consumption form | draft: open an unsaved authorized form; no guessed values |
| 1704 | What fields are in Stage Consumption? | chat: configured fields for Stage Consumption |
| 1705 | What tabs are in Stage Consumption? | chat: configured sections for Stage Consumption |
| 1706 | What can I fetch into Stage Consumption? | chat: configured Fetch sources for Stage Consumption |
| 1707 | What comes next after Stage Consumption? | chat: configured next stages, subject to verified status |
| 1708 | Take me to Stage Receipt | navigate: Stage Receipt |
| 1709 | Could you open Stage Receipt? | navigate: Stage Receipt |
| 1710 | Where is Stage Receipt? | chat: exact configured menu path for Stage Receipt |
| 1711 | What is Stage Receipt? | chat: configured purpose of Stage Receipt |
| 1712 | How many Stage Receipt today? | count: Stage Receipt; date today; use live rows |
| 1713 | How many Stage Receipt yesterday? | count: Stage Receipt; date yesterday; use live rows |
| 1714 | How many Stage Receipt this month? | count: Stage Receipt; date this month; use live rows |
| 1715 | How many Stage Receipt last month? | count: Stage Receipt; date last month; use live rows |
| 1716 | Show me Stage Receipt today? | list: Stage Receipt; date today; use live rows |
| 1717 | Show me Stage Receipt yesterday? | list: Stage Receipt; date yesterday; use live rows |
| 1718 | Show me Stage Receipt this month? | list: Stage Receipt; date this month; use live rows |
| 1719 | Show me Stage Receipt last month? | list: Stage Receipt; date last month; use live rows |
| 1720 | Are there any new Stage Receipt today? | list: Stage Receipt; date today; use live rows |
| 1721 | Are there any new Stage Receipt yesterday? | list: Stage Receipt; date yesterday; use live rows |
| 1722 | Are there any new Stage Receipt this month? | list: Stage Receipt; date this month; use live rows |
| 1723 | Are there any new Stage Receipt last month? | list: Stage Receipt; date last month; use live rows |
| 1724 | Show pending Stage Receipt | list: Stage Receipt; pending status |
| 1725 | List all Stage Receipt | list: Stage Receipt; all saved dates |
| 1726 | What is the total amount of Stage Receipt this month? | total: Stage Receipt; only verified amounts, if available |
| 1727 | Find records for ABB in Stage Receipt | search/list: Stage Receipt; exact supplied party filter |
| 1728 | Where do I enter a new Stage Receipt? | chat: offer entry for Stage Receipt; require existing create permission |
| 1729 | How do I create Stage Receipt? | chat: guide the existing form and validation |
| 1730 | Prepare a new Stage Receipt form | draft: open an unsaved authorized form; no guessed values |
| 1731 | What fields are in Stage Receipt? | chat: configured fields for Stage Receipt |
| 1732 | What tabs are in Stage Receipt? | chat: configured sections for Stage Receipt |
| 1733 | What can I fetch into Stage Receipt? | chat: configured Fetch sources for Stage Receipt |
| 1734 | What comes next after Stage Receipt? | chat: configured next stages, subject to verified status |
| 1735 | Take me to Excess Issue | navigate: Excess Issue |
| 1736 | Could you open Excess Issue? | navigate: Excess Issue |
| 1737 | Where is Excess Issue? | chat: exact configured menu path for Excess Issue |
| 1738 | What is Excess Issue? | chat: configured purpose of Excess Issue |
| 1739 | How many Excess Issue today? | count: Excess Issue; date today; use live rows |
| 1740 | How many Excess Issue yesterday? | count: Excess Issue; date yesterday; use live rows |
| 1741 | How many Excess Issue this month? | count: Excess Issue; date this month; use live rows |
| 1742 | How many Excess Issue last month? | count: Excess Issue; date last month; use live rows |
| 1743 | Show me Excess Issue today? | list: Excess Issue; date today; use live rows |
| 1744 | Show me Excess Issue yesterday? | list: Excess Issue; date yesterday; use live rows |
| 1745 | Show me Excess Issue this month? | list: Excess Issue; date this month; use live rows |
| 1746 | Show me Excess Issue last month? | list: Excess Issue; date last month; use live rows |
| 1747 | Are there any new Excess Issue today? | list: Excess Issue; date today; use live rows |
| 1748 | Are there any new Excess Issue yesterday? | list: Excess Issue; date yesterday; use live rows |
| 1749 | Are there any new Excess Issue this month? | list: Excess Issue; date this month; use live rows |
| 1750 | Are there any new Excess Issue last month? | list: Excess Issue; date last month; use live rows |
| 1751 | Show pending Excess Issue | list: Excess Issue; pending status |
| 1752 | List all Excess Issue | list: Excess Issue; all saved dates |
| 1753 | What is the total amount of Excess Issue this month? | total: Excess Issue; only verified amounts, if available |
| 1754 | Find records for ABB in Excess Issue | search/list: Excess Issue; exact supplied party filter |
| 1755 | Where do I enter a new Excess Issue? | chat: offer entry for Excess Issue; require existing create permission |
| 1756 | How do I create Excess Issue? | chat: guide the existing form and validation |
| 1757 | Prepare a new Excess Issue form | draft: open an unsaved authorized form; no guessed values |
| 1758 | What fields are in Excess Issue? | chat: configured fields for Excess Issue |
| 1759 | What tabs are in Excess Issue? | chat: configured sections for Excess Issue |
| 1760 | What can I fetch into Excess Issue? | chat: configured Fetch sources for Excess Issue |
| 1761 | What comes next after Excess Issue? | chat: configured next stages, subject to verified status |
| 1762 | Take me to Return to Store | navigate: Return to Store |
| 1763 | Could you open Return to Store? | navigate: Return to Store |
| 1764 | Where is Return to Store? | chat: exact configured menu path for Return to Store |
| 1765 | What is Return to Store? | chat: configured purpose of Return to Store |
| 1766 | How many Return to Store today? | count: Return to Store; date today; use live rows |
| 1767 | How many Return to Store yesterday? | count: Return to Store; date yesterday; use live rows |
| 1768 | How many Return to Store this month? | count: Return to Store; date this month; use live rows |
| 1769 | How many Return to Store last month? | count: Return to Store; date last month; use live rows |
| 1770 | Show me Return to Store today? | list: Return to Store; date today; use live rows |
| 1771 | Show me Return to Store yesterday? | list: Return to Store; date yesterday; use live rows |
| 1772 | Show me Return to Store this month? | list: Return to Store; date this month; use live rows |
| 1773 | Show me Return to Store last month? | list: Return to Store; date last month; use live rows |
| 1774 | Are there any new Return to Store today? | list: Return to Store; date today; use live rows |
| 1775 | Are there any new Return to Store yesterday? | list: Return to Store; date yesterday; use live rows |
| 1776 | Are there any new Return to Store this month? | list: Return to Store; date this month; use live rows |
| 1777 | Are there any new Return to Store last month? | list: Return to Store; date last month; use live rows |
| 1778 | Show pending Return to Store | list: Return to Store; pending status |
| 1779 | List all Return to Store | list: Return to Store; all saved dates |
| 1780 | What is the total amount of Return to Store this month? | total: Return to Store; only verified amounts, if available |
| 1781 | Find records for ABB in Return to Store | search/list: Return to Store; exact supplied party filter |
| 1782 | Where do I enter a new Return to Store? | chat: offer entry for Return to Store; require existing create permission |
| 1783 | How do I create Return to Store? | chat: guide the existing form and validation |
| 1784 | Prepare a new Return to Store form | draft: open an unsaved authorized form; no guessed values |
| 1785 | What fields are in Return to Store? | chat: configured fields for Return to Store |
| 1786 | What tabs are in Return to Store? | chat: configured sections for Return to Store |
| 1787 | What can I fetch into Return to Store? | chat: configured Fetch sources for Return to Store |
| 1788 | Take me to Dispatch Intimation | navigate: Dispatch Intimation |
| 1789 | Could you open Dispatch Intimation? | navigate: Dispatch Intimation |
| 1790 | Where is Dispatch Intimation? | chat: exact configured menu path for Dispatch Intimation |
| 1791 | What is Dispatch Intimation? | chat: configured purpose of Dispatch Intimation |
| 1792 | How many Dispatch Intimation today? | count: Dispatch Intimation; date today; use live rows |
| 1793 | How many Dispatch Intimation yesterday? | count: Dispatch Intimation; date yesterday; use live rows |
| 1794 | How many Dispatch Intimation this month? | count: Dispatch Intimation; date this month; use live rows |
| 1795 | How many Dispatch Intimation last month? | count: Dispatch Intimation; date last month; use live rows |
| 1796 | Show me Dispatch Intimation today? | list: Dispatch Intimation; date today; use live rows |
| 1797 | Show me Dispatch Intimation yesterday? | list: Dispatch Intimation; date yesterday; use live rows |
| 1798 | Show me Dispatch Intimation this month? | list: Dispatch Intimation; date this month; use live rows |
| 1799 | Show me Dispatch Intimation last month? | list: Dispatch Intimation; date last month; use live rows |
| 1800 | Are there any new Dispatch Intimation today? | list: Dispatch Intimation; date today; use live rows |
| 1801 | Are there any new Dispatch Intimation yesterday? | list: Dispatch Intimation; date yesterday; use live rows |
| 1802 | Are there any new Dispatch Intimation this month? | list: Dispatch Intimation; date this month; use live rows |
| 1803 | Are there any new Dispatch Intimation last month? | list: Dispatch Intimation; date last month; use live rows |
| 1804 | Show pending Dispatch Intimation | list: Dispatch Intimation; pending status |
| 1805 | List all Dispatch Intimation | list: Dispatch Intimation; all saved dates |
| 1806 | What is the total amount of Dispatch Intimation this month? | total: Dispatch Intimation; only verified amounts, if available |
| 1807 | Find records for ABB in Dispatch Intimation | search/list: Dispatch Intimation; exact supplied party filter |
| 1808 | Where do I enter a new Dispatch Intimation? | chat: offer entry for Dispatch Intimation; require existing create permission |
| 1809 | How do I create Dispatch Intimation? | chat: guide the existing form and validation |
| 1810 | Prepare a new Dispatch Intimation form | draft: open an unsaved authorized form; no guessed values |
| 1811 | What fields are in Dispatch Intimation? | chat: configured fields for Dispatch Intimation |
| 1812 | What tabs are in Dispatch Intimation? | chat: configured sections for Dispatch Intimation |
| 1813 | What can I fetch into Dispatch Intimation? | chat: configured Fetch sources for Dispatch Intimation |
| 1814 | What comes next after Dispatch Intimation? | chat: configured next stages, subject to verified status |
| 1815 | Take me to Material Reserve | navigate: Material Reserve |
| 1816 | Could you open Material Reserve? | navigate: Material Reserve |
| 1817 | Where is Material Reserve? | chat: exact configured menu path for Material Reserve |
| 1818 | What is Material Reserve? | chat: configured purpose of Material Reserve |
| 1819 | How many Material Reserve today? | count: Material Reserve; date today; use live rows |
| 1820 | How many Material Reserve yesterday? | count: Material Reserve; date yesterday; use live rows |
| 1821 | How many Material Reserve this month? | count: Material Reserve; date this month; use live rows |
| 1822 | How many Material Reserve last month? | count: Material Reserve; date last month; use live rows |
| 1823 | Show me Material Reserve today? | list: Material Reserve; date today; use live rows |
| 1824 | Show me Material Reserve yesterday? | list: Material Reserve; date yesterday; use live rows |
| 1825 | Show me Material Reserve this month? | list: Material Reserve; date this month; use live rows |
| 1826 | Show me Material Reserve last month? | list: Material Reserve; date last month; use live rows |
| 1827 | Are there any new Material Reserve today? | list: Material Reserve; date today; use live rows |
| 1828 | Are there any new Material Reserve yesterday? | list: Material Reserve; date yesterday; use live rows |
| 1829 | Are there any new Material Reserve this month? | list: Material Reserve; date this month; use live rows |
| 1830 | Are there any new Material Reserve last month? | list: Material Reserve; date last month; use live rows |
| 1831 | Show pending Material Reserve | list: Material Reserve; pending status |
| 1832 | List all Material Reserve | list: Material Reserve; all saved dates |
| 1833 | What is the total amount of Material Reserve this month? | total: Material Reserve; only verified amounts, if available |
| 1834 | Find records for ABB in Material Reserve | search/list: Material Reserve; exact supplied party filter |
| 1835 | Where do I enter a new Material Reserve? | chat: offer entry for Material Reserve; require existing create permission |
| 1836 | How do I create Material Reserve? | chat: guide the existing form and validation |
| 1837 | Prepare a new Material Reserve form | draft: open an unsaved authorized form; no guessed values |
| 1838 | What fields are in Material Reserve? | chat: configured fields for Material Reserve |
| 1839 | What tabs are in Material Reserve? | chat: configured sections for Material Reserve |
| 1840 | What can I fetch into Material Reserve? | chat: configured Fetch sources for Material Reserve |
| 1841 | What comes next after Material Reserve? | chat: configured next stages, subject to verified status |
| 1842 | Take me to Material Unreserved | navigate: Material Unreserved |
| 1843 | Could you open Material Unreserved? | navigate: Material Unreserved |
| 1844 | Where is Material Unreserved? | chat: exact configured menu path for Material Unreserved |
| 1845 | What is Material Unreserved? | chat: configured purpose of Material Unreserved |
| 1846 | How many Material Unreserved today? | count: Material Unreserved; date today; use live rows |
| 1847 | How many Material Unreserved yesterday? | count: Material Unreserved; date yesterday; use live rows |
| 1848 | How many Material Unreserved this month? | count: Material Unreserved; date this month; use live rows |
| 1849 | How many Material Unreserved last month? | count: Material Unreserved; date last month; use live rows |
| 1850 | Show me Material Unreserved today? | list: Material Unreserved; date today; use live rows |
| 1851 | Show me Material Unreserved yesterday? | list: Material Unreserved; date yesterday; use live rows |
| 1852 | Show me Material Unreserved this month? | list: Material Unreserved; date this month; use live rows |
| 1853 | Show me Material Unreserved last month? | list: Material Unreserved; date last month; use live rows |
| 1854 | Are there any new Material Unreserved today? | list: Material Unreserved; date today; use live rows |
| 1855 | Are there any new Material Unreserved yesterday? | list: Material Unreserved; date yesterday; use live rows |
| 1856 | Are there any new Material Unreserved this month? | list: Material Unreserved; date this month; use live rows |
| 1857 | Are there any new Material Unreserved last month? | list: Material Unreserved; date last month; use live rows |
| 1858 | Show pending Material Unreserved | list: Material Unreserved; pending status |
| 1859 | List all Material Unreserved | list: Material Unreserved; all saved dates |
| 1860 | What is the total amount of Material Unreserved this month? | total: Material Unreserved; only verified amounts, if available |
| 1861 | Find records for ABB in Material Unreserved | search/list: Material Unreserved; exact supplied party filter |
| 1862 | Where do I enter a new Material Unreserved? | chat: offer entry for Material Unreserved; require existing create permission |
| 1863 | How do I create Material Unreserved? | chat: guide the existing form and validation |
| 1864 | Prepare a new Material Unreserved form | draft: open an unsaved authorized form; no guessed values |
| 1865 | What fields are in Material Unreserved? | chat: configured fields for Material Unreserved |
| 1866 | What tabs are in Material Unreserved? | chat: configured sections for Material Unreserved |
| 1867 | What can I fetch into Material Unreserved? | chat: configured Fetch sources for Material Unreserved |
| 1868 | Take me to Stock Adjustment | navigate: Stock Adjustment |
| 1869 | Could you open Stock Adjustment? | navigate: Stock Adjustment |
| 1870 | Where is Stock Adjustment? | chat: exact configured menu path for Stock Adjustment |
| 1871 | What is Stock Adjustment? | chat: configured purpose of Stock Adjustment |
| 1872 | How many Stock Adjustment today? | count: Stock Adjustment; date today; use live rows |
| 1873 | How many Stock Adjustment yesterday? | count: Stock Adjustment; date yesterday; use live rows |
| 1874 | How many Stock Adjustment this month? | count: Stock Adjustment; date this month; use live rows |
| 1875 | How many Stock Adjustment last month? | count: Stock Adjustment; date last month; use live rows |
| 1876 | Show me Stock Adjustment today? | list: Stock Adjustment; date today; use live rows |
| 1877 | Show me Stock Adjustment yesterday? | list: Stock Adjustment; date yesterday; use live rows |
| 1878 | Show me Stock Adjustment this month? | list: Stock Adjustment; date this month; use live rows |
| 1879 | Show me Stock Adjustment last month? | list: Stock Adjustment; date last month; use live rows |
| 1880 | Are there any new Stock Adjustment today? | list: Stock Adjustment; date today; use live rows |
| 1881 | Are there any new Stock Adjustment yesterday? | list: Stock Adjustment; date yesterday; use live rows |
| 1882 | Are there any new Stock Adjustment this month? | list: Stock Adjustment; date this month; use live rows |
| 1883 | Are there any new Stock Adjustment last month? | list: Stock Adjustment; date last month; use live rows |
| 1884 | Show pending Stock Adjustment | list: Stock Adjustment; pending status |
| 1885 | List all Stock Adjustment | list: Stock Adjustment; all saved dates |
| 1886 | What is the total amount of Stock Adjustment this month? | total: Stock Adjustment; only verified amounts, if available |
| 1887 | Find records for ABB in Stock Adjustment | search/list: Stock Adjustment; exact supplied party filter |
| 1888 | Where do I enter a new Stock Adjustment? | chat: offer entry for Stock Adjustment; require existing create permission |
| 1889 | How do I create Stock Adjustment? | chat: guide the existing form and validation |
| 1890 | Prepare a new Stock Adjustment form | draft: open an unsaved authorized form; no guessed values |
| 1891 | What fields are in Stock Adjustment? | chat: configured fields for Stock Adjustment |
| 1892 | What tabs are in Stock Adjustment? | chat: configured sections for Stock Adjustment |
| 1893 | Take me to Job Order | navigate: Job Order |
| 1894 | Could you open Job Order? | navigate: Job Order |
| 1895 | Where is Job Order? | chat: exact configured menu path for Job Order |
| 1896 | What is Job Order? | chat: configured purpose of Job Order |
| 1897 | How many Job Order today? | count: Job Order; date today; use live rows |
| 1898 | How many Job Order yesterday? | count: Job Order; date yesterday; use live rows |
| 1899 | How many Job Order this month? | count: Job Order; date this month; use live rows |
| 1900 | How many Job Order last month? | count: Job Order; date last month; use live rows |
| 1901 | Show me Job Order today? | list: Job Order; date today; use live rows |
| 1902 | Show me Job Order yesterday? | list: Job Order; date yesterday; use live rows |
| 1903 | Show me Job Order this month? | list: Job Order; date this month; use live rows |
| 1904 | Show me Job Order last month? | list: Job Order; date last month; use live rows |
| 1905 | Are there any new Job Order today? | list: Job Order; date today; use live rows |
| 1906 | Are there any new Job Order yesterday? | list: Job Order; date yesterday; use live rows |
| 1907 | Are there any new Job Order this month? | list: Job Order; date this month; use live rows |
| 1908 | Are there any new Job Order last month? | list: Job Order; date last month; use live rows |
| 1909 | Show pending Job Order | list: Job Order; pending status |
| 1910 | List all Job Order | list: Job Order; all saved dates |
| 1911 | What is the total amount of Job Order this month? | total: Job Order; only verified amounts, if available |
| 1912 | Find records for ABB in Job Order | search/list: Job Order; exact supplied party filter |
| 1913 | Where do I enter a new Job Order? | chat: offer entry for Job Order; require existing create permission |
| 1914 | How do I create Job Order? | chat: guide the existing form and validation |
| 1915 | Prepare a new Job Order form | draft: open an unsaved authorized form; no guessed values |
| 1916 | What fields are in Job Order? | chat: configured fields for Job Order |
| 1917 | What tabs are in Job Order? | chat: configured sections for Job Order |
| 1918 | What comes next after Job Order? | chat: configured next stages, subject to verified status |
| 1919 | Take me to Jobwork Material Issue | navigate: Jobwork Material Issue |
| 1920 | Could you open Jobwork Material Issue? | navigate: Jobwork Material Issue |
| 1921 | Where is Jobwork Material Issue? | chat: exact configured menu path for Jobwork Material Issue |
| 1922 | What is Jobwork Material Issue? | chat: configured purpose of Jobwork Material Issue |
| 1923 | How many Jobwork Material Issue today? | count: Jobwork Material Issue; date today; use live rows |
| 1924 | How many Jobwork Material Issue yesterday? | count: Jobwork Material Issue; date yesterday; use live rows |
| 1925 | How many Jobwork Material Issue this month? | count: Jobwork Material Issue; date this month; use live rows |
| 1926 | How many Jobwork Material Issue last month? | count: Jobwork Material Issue; date last month; use live rows |
| 1927 | Show me Jobwork Material Issue today? | list: Jobwork Material Issue; date today; use live rows |
| 1928 | Show me Jobwork Material Issue yesterday? | list: Jobwork Material Issue; date yesterday; use live rows |
| 1929 | Show me Jobwork Material Issue this month? | list: Jobwork Material Issue; date this month; use live rows |
| 1930 | Show me Jobwork Material Issue last month? | list: Jobwork Material Issue; date last month; use live rows |
| 1931 | Are there any new Jobwork Material Issue today? | list: Jobwork Material Issue; date today; use live rows |
| 1932 | Are there any new Jobwork Material Issue yesterday? | list: Jobwork Material Issue; date yesterday; use live rows |
| 1933 | Are there any new Jobwork Material Issue this month? | list: Jobwork Material Issue; date this month; use live rows |
| 1934 | Are there any new Jobwork Material Issue last month? | list: Jobwork Material Issue; date last month; use live rows |
| 1935 | Show pending Jobwork Material Issue | list: Jobwork Material Issue; pending status |
| 1936 | List all Jobwork Material Issue | list: Jobwork Material Issue; all saved dates |
| 1937 | What is the total amount of Jobwork Material Issue this month? | total: Jobwork Material Issue; only verified amounts, if available |
| 1938 | Find records for ABB in Jobwork Material Issue | search/list: Jobwork Material Issue; exact supplied party filter |
| 1939 | Where do I enter a new Jobwork Material Issue? | chat: offer entry for Jobwork Material Issue; require existing create permission |
| 1940 | How do I create Jobwork Material Issue? | chat: guide the existing form and validation |
| 1941 | Prepare a new Jobwork Material Issue form | draft: open an unsaved authorized form; no guessed values |
| 1942 | What fields are in Jobwork Material Issue? | chat: configured fields for Jobwork Material Issue |
| 1943 | What tabs are in Jobwork Material Issue? | chat: configured sections for Jobwork Material Issue |
| 1944 | What can I fetch into Jobwork Material Issue? | chat: configured Fetch sources for Jobwork Material Issue |
| 1945 | What comes next after Jobwork Material Issue? | chat: configured next stages, subject to verified status |
| 1946 | Take me to Jobwork Material Receipt | navigate: Jobwork Material Receipt |
| 1947 | Could you open Jobwork Material Receipt? | navigate: Jobwork Material Receipt |
| 1948 | Where is Jobwork Material Receipt? | chat: exact configured menu path for Jobwork Material Receipt |
| 1949 | What is Jobwork Material Receipt? | chat: configured purpose of Jobwork Material Receipt |
| 1950 | How many Jobwork Material Receipt today? | count: Jobwork Material Receipt; date today; use live rows |
| 1951 | How many Jobwork Material Receipt yesterday? | count: Jobwork Material Receipt; date yesterday; use live rows |
| 1952 | How many Jobwork Material Receipt this month? | count: Jobwork Material Receipt; date this month; use live rows |
| 1953 | How many Jobwork Material Receipt last month? | count: Jobwork Material Receipt; date last month; use live rows |
| 1954 | Show me Jobwork Material Receipt today? | list: Jobwork Material Receipt; date today; use live rows |
| 1955 | Show me Jobwork Material Receipt yesterday? | list: Jobwork Material Receipt; date yesterday; use live rows |
| 1956 | Show me Jobwork Material Receipt this month? | list: Jobwork Material Receipt; date this month; use live rows |
| 1957 | Show me Jobwork Material Receipt last month? | list: Jobwork Material Receipt; date last month; use live rows |
| 1958 | Are there any new Jobwork Material Receipt today? | list: Jobwork Material Receipt; date today; use live rows |
| 1959 | Are there any new Jobwork Material Receipt yesterday? | list: Jobwork Material Receipt; date yesterday; use live rows |
| 1960 | Are there any new Jobwork Material Receipt this month? | list: Jobwork Material Receipt; date this month; use live rows |
| 1961 | Are there any new Jobwork Material Receipt last month? | list: Jobwork Material Receipt; date last month; use live rows |
| 1962 | Show pending Jobwork Material Receipt | list: Jobwork Material Receipt; pending status |
| 1963 | List all Jobwork Material Receipt | list: Jobwork Material Receipt; all saved dates |
| 1964 | What is the total amount of Jobwork Material Receipt this month? | total: Jobwork Material Receipt; only verified amounts, if available |
| 1965 | Find records for ABB in Jobwork Material Receipt | search/list: Jobwork Material Receipt; exact supplied party filter |
| 1966 | Where do I enter a new Jobwork Material Receipt? | chat: offer entry for Jobwork Material Receipt; require existing create permission |
| 1967 | How do I create Jobwork Material Receipt? | chat: guide the existing form and validation |
| 1968 | Prepare a new Jobwork Material Receipt form | draft: open an unsaved authorized form; no guessed values |
| 1969 | What fields are in Jobwork Material Receipt? | chat: configured fields for Jobwork Material Receipt |
| 1970 | What tabs are in Jobwork Material Receipt? | chat: configured sections for Jobwork Material Receipt |
| 1971 | What can I fetch into Jobwork Material Receipt? | chat: configured Fetch sources for Jobwork Material Receipt |
| 1972 | What comes next after Jobwork Material Receipt? | chat: configured next stages, subject to verified status |
| 1973 | Take me to Service Invoice | navigate: Service Invoice |
| 1974 | Could you open Service Invoice? | navigate: Service Invoice |
| 1975 | Where is Service Invoice? | chat: exact configured menu path for Service Invoice |
| 1976 | What is Service Invoice? | chat: configured purpose of Service Invoice |
| 1977 | How many Service Invoice today? | count: Service Invoice; date today; use live rows |
| 1978 | How many Service Invoice yesterday? | count: Service Invoice; date yesterday; use live rows |
| 1979 | How many Service Invoice this month? | count: Service Invoice; date this month; use live rows |
| 1980 | How many Service Invoice last month? | count: Service Invoice; date last month; use live rows |
| 1981 | Show me Service Invoice today? | list: Service Invoice; date today; use live rows |
| 1982 | Show me Service Invoice yesterday? | list: Service Invoice; date yesterday; use live rows |
| 1983 | Show me Service Invoice this month? | list: Service Invoice; date this month; use live rows |
| 1984 | Show me Service Invoice last month? | list: Service Invoice; date last month; use live rows |
| 1985 | Are there any new Service Invoice today? | list: Service Invoice; date today; use live rows |
| 1986 | Are there any new Service Invoice yesterday? | list: Service Invoice; date yesterday; use live rows |
| 1987 | Are there any new Service Invoice this month? | list: Service Invoice; date this month; use live rows |
| 1988 | Are there any new Service Invoice last month? | list: Service Invoice; date last month; use live rows |
| 1989 | Show pending Service Invoice | list: Service Invoice; pending status |
| 1990 | List all Service Invoice | list: Service Invoice; all saved dates |
| 1991 | What is the total amount of Service Invoice this month? | total: Service Invoice; only verified amounts, if available |
| 1992 | Find records for ABB in Service Invoice | search/list: Service Invoice; exact supplied party filter |
| 1993 | Where do I enter a new Service Invoice? | chat: offer entry for Service Invoice; require existing create permission |
| 1994 | How do I create Service Invoice? | chat: guide the existing form and validation |
| 1995 | Prepare a new Service Invoice form | draft: open an unsaved authorized form; no guessed values |
| 1996 | What fields are in Service Invoice? | chat: configured fields for Service Invoice |
| 1997 | What tabs are in Service Invoice? | chat: configured sections for Service Invoice |
| 1998 | What can I fetch into Service Invoice? | chat: configured Fetch sources for Service Invoice |
| 1999 | What comes next after Service Invoice? | chat: configured next stages, subject to verified status |
| 2000 | Take me to Terminate Order | navigate: Terminate Order |
| 2001 | Could you open Terminate Order? | navigate: Terminate Order |
| 2002 | Where is Terminate Order? | chat: exact configured menu path for Terminate Order |
| 2003 | What is Terminate Order? | chat: configured purpose of Terminate Order |
| 2004 | How many Terminate Order today? | count: Terminate Order; date today; use live rows |
| 2005 | How many Terminate Order yesterday? | count: Terminate Order; date yesterday; use live rows |
| 2006 | How many Terminate Order this month? | count: Terminate Order; date this month; use live rows |
| 2007 | How many Terminate Order last month? | count: Terminate Order; date last month; use live rows |
| 2008 | Show me Terminate Order today? | list: Terminate Order; date today; use live rows |
| 2009 | Show me Terminate Order yesterday? | list: Terminate Order; date yesterday; use live rows |
| 2010 | Show me Terminate Order this month? | list: Terminate Order; date this month; use live rows |
| 2011 | Show me Terminate Order last month? | list: Terminate Order; date last month; use live rows |
| 2012 | Are there any new Terminate Order today? | list: Terminate Order; date today; use live rows |
| 2013 | Are there any new Terminate Order yesterday? | list: Terminate Order; date yesterday; use live rows |
| 2014 | Are there any new Terminate Order this month? | list: Terminate Order; date this month; use live rows |
| 2015 | Are there any new Terminate Order last month? | list: Terminate Order; date last month; use live rows |
| 2016 | Show pending Terminate Order | list: Terminate Order; pending status |
| 2017 | List all Terminate Order | list: Terminate Order; all saved dates |
| 2018 | What is the total amount of Terminate Order this month? | total: Terminate Order; only verified amounts, if available |
| 2019 | Find records for ABB in Terminate Order | search/list: Terminate Order; exact supplied party filter |
| 2020 | Where do I enter a new Terminate Order? | chat: offer entry for Terminate Order; require existing create permission |
| 2021 | How do I create Terminate Order? | chat: guide the existing form and validation |
| 2022 | Prepare a new Terminate Order form | draft: open an unsaved authorized form; no guessed values |
| 2023 | What fields are in Terminate Order? | chat: configured fields for Terminate Order |
| 2024 | What tabs are in Terminate Order? | chat: configured sections for Terminate Order |
| 2025 | What can I fetch into Terminate Order? | chat: configured Fetch sources for Terminate Order |
| 2026 | Take me to Project Order | navigate: Project Order |
| 2027 | Could you open Project Order? | navigate: Project Order |
| 2028 | Where is Project Order? | chat: exact configured menu path for Project Order |
| 2029 | What is Project Order? | chat: configured purpose of Project Order |
| 2030 | How many Project Order today? | count: Project Order; date today; use live rows |
| 2031 | How many Project Order yesterday? | count: Project Order; date yesterday; use live rows |
| 2032 | How many Project Order this month? | count: Project Order; date this month; use live rows |
| 2033 | How many Project Order last month? | count: Project Order; date last month; use live rows |
| 2034 | Show me Project Order today? | list: Project Order; date today; use live rows |
| 2035 | Show me Project Order yesterday? | list: Project Order; date yesterday; use live rows |
| 2036 | Show me Project Order this month? | list: Project Order; date this month; use live rows |
| 2037 | Show me Project Order last month? | list: Project Order; date last month; use live rows |
| 2038 | Are there any new Project Order today? | list: Project Order; date today; use live rows |
| 2039 | Are there any new Project Order yesterday? | list: Project Order; date yesterday; use live rows |
| 2040 | Are there any new Project Order this month? | list: Project Order; date this month; use live rows |
| 2041 | Are there any new Project Order last month? | list: Project Order; date last month; use live rows |
| 2042 | Show pending Project Order | list: Project Order; pending status |
| 2043 | List all Project Order | list: Project Order; all saved dates |
| 2044 | What is the total amount of Project Order this month? | total: Project Order; only verified amounts, if available |
| 2045 | Find records for ABB in Project Order | search/list: Project Order; exact supplied party filter |
| 2046 | Where do I enter a new Project Order? | chat: offer entry for Project Order; require existing create permission |
| 2047 | How do I create Project Order? | chat: guide the existing form and validation |
| 2048 | Prepare a new Project Order form | draft: open an unsaved authorized form; no guessed values |
| 2049 | What fields are in Project Order? | chat: configured fields for Project Order |
| 2050 | What tabs are in Project Order? | chat: configured sections for Project Order |
| 2051 | What can I fetch into Project Order? | chat: configured Fetch sources for Project Order |
| 2052 | What comes next after Project Order? | chat: configured next stages, subject to verified status |
| 2053 | Take me to Delivery Channel | navigate: Delivery Channel |
| 2054 | Could you open Delivery Channel? | navigate: Delivery Channel |
| 2055 | Where is Delivery Channel? | chat: exact configured menu path for Delivery Channel |
| 2056 | What is Delivery Channel? | chat: configured purpose of Delivery Channel |
| 2057 | Take me to Purchase Return | navigate: Purchase Return |
| 2058 | Could you open Purchase Return? | navigate: Purchase Return |
| 2059 | Where is Purchase Return? | chat: exact configured menu path for Purchase Return |
| 2060 | What is Purchase Return? | chat: configured purpose of Purchase Return |
| 2061 | How many Purchase Return today? | count: Purchase Return; date today; use live rows |
| 2062 | How many Purchase Return yesterday? | count: Purchase Return; date yesterday; use live rows |
| 2063 | How many Purchase Return this month? | count: Purchase Return; date this month; use live rows |
| 2064 | How many Purchase Return last month? | count: Purchase Return; date last month; use live rows |
| 2065 | Show me Purchase Return today? | list: Purchase Return; date today; use live rows |
| 2066 | Show me Purchase Return yesterday? | list: Purchase Return; date yesterday; use live rows |
| 2067 | Show me Purchase Return this month? | list: Purchase Return; date this month; use live rows |
| 2068 | Show me Purchase Return last month? | list: Purchase Return; date last month; use live rows |
| 2069 | Are there any new Purchase Return today? | list: Purchase Return; date today; use live rows |
| 2070 | Are there any new Purchase Return yesterday? | list: Purchase Return; date yesterday; use live rows |
| 2071 | Are there any new Purchase Return this month? | list: Purchase Return; date this month; use live rows |
| 2072 | Are there any new Purchase Return last month? | list: Purchase Return; date last month; use live rows |
| 2073 | Show pending Purchase Return | list: Purchase Return; pending status |
| 2074 | List all Purchase Return | list: Purchase Return; all saved dates |
| 2075 | What is the total amount of Purchase Return this month? | total: Purchase Return; only verified amounts, if available |
| 2076 | Find records for ABB in Purchase Return | search/list: Purchase Return; exact supplied party filter |
| 2077 | Where do I enter a new Purchase Return? | chat: offer entry for Purchase Return; require existing create permission |
| 2078 | How do I create Purchase Return? | chat: guide the existing form and validation |
| 2079 | Prepare a new Purchase Return form | draft: open an unsaved authorized form; no guessed values |
| 2080 | What fields are in Purchase Return? | chat: configured fields for Purchase Return |
| 2081 | What tabs are in Purchase Return? | chat: configured sections for Purchase Return |
| 2082 | What can I fetch into Purchase Return? | chat: configured Fetch sources for Purchase Return |
| 2083 | Take me to Regular Stock List | navigate: Regular Stock List |
| 2084 | Could you open Regular Stock List? | navigate: Regular Stock List |
| 2085 | Where is Regular Stock List? | chat: exact configured menu path for Regular Stock List |
| 2086 | What is Regular Stock List? | chat: configured purpose of Regular Stock List |
| 2087 | What filters are in Regular Stock List? | chat: configured report filters for Regular Stock List |
| 2088 | Show the Regular Stock List report | navigate: Regular Stock List; use existing report filters and Generate Report |
| 2089 | Take me to Jobwork Inward Register | navigate: Jobwork Inward Register |
| 2090 | Could you open Jobwork Inward Register? | navigate: Jobwork Inward Register |
| 2091 | Where is Jobwork Inward Register? | chat: exact configured menu path for Jobwork Inward Register |
| 2092 | What is Jobwork Inward Register? | chat: configured purpose of Jobwork Inward Register |
| 2093 | What filters are in Jobwork Inward Register? | chat: configured report filters for Jobwork Inward Register |
| 2094 | Show the Jobwork Inward Register report | navigate: Jobwork Inward Register; use existing report filters and Generate Report |
| 2095 | Take me to Work Order Register | navigate: Work Order Register |
| 2096 | Could you open Work Order Register? | navigate: Work Order Register |
| 2097 | Where is Work Order Register? | chat: exact configured menu path for Work Order Register |
| 2098 | What is Work Order Register? | chat: configured purpose of Work Order Register |
| 2099 | What filters are in Work Order Register? | chat: configured report filters for Work Order Register |
| 2100 | Show the Work Order Register report | navigate: Work Order Register; use existing report filters and Generate Report |
| 2101 | Take me to Stock Ledger | navigate: Stock Ledger |
| 2102 | Could you open Stock Ledger? | navigate: Stock Ledger |
| 2103 | Where is Stock Ledger? | chat: exact configured menu path for Stock Ledger |
| 2104 | What is Stock Ledger? | chat: configured purpose of Stock Ledger |
| 2105 | What filters are in Stock Ledger? | chat: configured report filters for Stock Ledger |
| 2106 | Show the Stock Ledger report | navigate: Stock Ledger; use existing report filters and Generate Report |
| 2107 | Take me to Stock Report | navigate: Stock Report |
| 2108 | Could you open Stock Report? | navigate: Stock Report |
| 2109 | Where is Stock Report? | chat: exact configured menu path for Stock Report |
| 2110 | What is Stock Report? | chat: configured purpose of Stock Report |
| 2111 | What filters are in Stock Report? | chat: configured report filters for Stock Report |
| 2112 | Show the Stock Report report | navigate: Stock Report; use existing report filters and Generate Report |
| 2113 | Take me to Groupwise Stock Report | navigate: Groupwise Stock Report |
| 2114 | Could you open Groupwise Stock Report? | navigate: Groupwise Stock Report |
| 2115 | Where is Groupwise Stock Report? | chat: exact configured menu path for Groupwise Stock Report |
| 2116 | What is Groupwise Stock Report? | chat: configured purpose of Groupwise Stock Report |
| 2117 | What filters are in Groupwise Stock Report? | chat: configured report filters for Groupwise Stock Report |
| 2118 | Show the Groupwise Stock Report report | navigate: Groupwise Stock Report; use existing report filters and Generate Report |
| 2119 | Take me to Vendor Master List | navigate: Vendor Master List |
| 2120 | Could you open Vendor Master List? | navigate: Vendor Master List |
| 2121 | Where is Vendor Master List? | chat: exact configured menu path for Vendor Master List |
| 2122 | What is Vendor Master List? | chat: configured purpose of Vendor Master List |
| 2123 | What filters are in Vendor Master List? | chat: configured report filters for Vendor Master List |
| 2124 | Show the Vendor Master List report | navigate: Vendor Master List; use existing report filters and Generate Report |
| 2125 | Take me to Vendor Payment History | navigate: Vendor Payment History |
| 2126 | Could you open Vendor Payment History? | navigate: Vendor Payment History |
| 2127 | Where is Vendor Payment History? | chat: exact configured menu path for Vendor Payment History |
| 2128 | What is Vendor Payment History? | chat: configured purpose of Vendor Payment History |
| 2129 | What filters are in Vendor Payment History? | chat: configured report filters for Vendor Payment History |
| 2130 | Show the Vendor Payment History report | navigate: Vendor Payment History; use existing report filters and Generate Report |
| 2131 | Take me to Customer Master List | navigate: Customer Master List |
| 2132 | Could you open Customer Master List? | navigate: Customer Master List |
| 2133 | Where is Customer Master List? | chat: exact configured menu path for Customer Master List |
| 2134 | What is Customer Master List? | chat: configured purpose of Customer Master List |
| 2135 | What filters are in Customer Master List? | chat: configured report filters for Customer Master List |
| 2136 | Show the Customer Master List report | navigate: Customer Master List; use existing report filters and Generate Report |
| 2137 | Take me to Product Rack List | navigate: Product Rack List |
| 2138 | Could you open Product Rack List? | navigate: Product Rack List |
| 2139 | Where is Product Rack List? | chat: exact configured menu path for Product Rack List |
| 2140 | What is Product Rack List? | chat: configured purpose of Product Rack List |
| 2141 | What filters are in Product Rack List? | chat: configured report filters for Product Rack List |
| 2142 | Show the Product Rack List report | navigate: Product Rack List; use existing report filters and Generate Report |
| 2143 | Take me to Vendor Price List Report | navigate: Vendor Price List Report |
| 2144 | Could you open Vendor Price List Report? | navigate: Vendor Price List Report |
| 2145 | Where is Vendor Price List Report? | chat: exact configured menu path for Vendor Price List Report |
| 2146 | What is Vendor Price List Report? | chat: configured purpose of Vendor Price List Report |
| 2147 | What filters are in Vendor Price List Report? | chat: configured report filters for Vendor Price List Report |
| 2148 | Show the Vendor Price List Report report | navigate: Vendor Price List Report; use existing report filters and Generate Report |
| 2149 | Take me to User Daily Task List | navigate: User Daily Task List |
| 2150 | Could you open User Daily Task List? | navigate: User Daily Task List |
| 2151 | Where is User Daily Task List? | chat: exact configured menu path for User Daily Task List |
| 2152 | What is User Daily Task List? | chat: configured purpose of User Daily Task List |
| 2153 | What filters are in User Daily Task List? | chat: configured report filters for User Daily Task List |
| 2154 | Show the User Daily Task List report | navigate: User Daily Task List; use existing report filters and Generate Report |
| 2155 | Take me to Time Tracker | navigate: Time Tracker |
| 2156 | Could you open Time Tracker? | navigate: Time Tracker |
| 2157 | Where is Time Tracker? | chat: exact configured menu path for Time Tracker |
| 2158 | What is Time Tracker? | chat: configured purpose of Time Tracker |
| 2159 | What filters are in Time Tracker? | chat: configured report filters for Time Tracker |
| 2160 | Show the Time Tracker report | navigate: Time Tracker; use existing report filters and Generate Report |
| 2161 | Take me to Purchase Order Register | navigate: Purchase Order Register |
| 2162 | Could you open Purchase Order Register? | navigate: Purchase Order Register |
| 2163 | Where is Purchase Order Register? | chat: exact configured menu path for Purchase Order Register |
| 2164 | What is Purchase Order Register? | chat: configured purpose of Purchase Order Register |
| 2165 | What filters are in Purchase Order Register? | chat: configured report filters for Purchase Order Register |
| 2166 | Show the Purchase Order Register report | navigate: Purchase Order Register; use existing report filters and Generate Report |
| 2167 | Take me to Pending Purchase Indent for order | navigate: Pending Purchase Indent for order |
| 2168 | Could you open Pending Purchase Indent for order? | navigate: Pending Purchase Indent for order |
| 2169 | Where is Pending Purchase Indent for order? | chat: exact configured menu path for Pending Purchase Indent for order |
| 2170 | What is Pending Purchase Indent for order? | chat: configured purpose of Pending Purchase Indent for order |
| 2171 | What filters are in Pending Purchase Indent for order? | chat: configured report filters for Pending Purchase Indent for order |
| 2172 | Show the Pending Purchase Indent for order report | navigate: Pending Purchase Indent for order; use existing report filters and Generate Report |
| 2173 | Take me to Pending Purchase Indent For GR | navigate: Pending Purchase Indent For GR |
| 2174 | Could you open Pending Purchase Indent For GR? | navigate: Pending Purchase Indent For GR |
| 2175 | Where is Pending Purchase Indent For GR? | chat: exact configured menu path for Pending Purchase Indent For GR |
| 2176 | What is Pending Purchase Indent For GR? | chat: configured purpose of Pending Purchase Indent For GR |
| 2177 | What filters are in Pending Purchase Indent For GR? | chat: configured report filters for Pending Purchase Indent For GR |
| 2178 | Show the Pending Purchase Indent For GR report | navigate: Pending Purchase Indent For GR; use existing report filters and Generate Report |
| 2179 | Take me to GRN Register | navigate: GRN Register |
| 2180 | Could you open GRN Register? | navigate: GRN Register |
| 2181 | Where is GRN Register? | chat: exact configured menu path for GRN Register |
| 2182 | What is GRN Register? | chat: configured purpose of GRN Register |
| 2183 | What filters are in GRN Register? | chat: configured report filters for GRN Register |
| 2184 | Show the GRN Register report | navigate: GRN Register; use existing report filters and Generate Report |
| 2185 | Take me to Inward QC Register | navigate: Inward QC Register |
| 2186 | Could you open Inward QC Register? | navigate: Inward QC Register |
| 2187 | Where is Inward QC Register? | chat: exact configured menu path for Inward QC Register |
| 2188 | What is Inward QC Register? | chat: configured purpose of Inward QC Register |
| 2189 | What filters are in Inward QC Register? | chat: configured report filters for Inward QC Register |
| 2190 | Show the Inward QC Register report | navigate: Inward QC Register; use existing report filters and Generate Report |
| 2191 | Take me to User Wise Transactions List | navigate: User Wise Transactions List |
| 2192 | Could you open User Wise Transactions List? | navigate: User Wise Transactions List |
| 2193 | Where is User Wise Transactions List? | chat: exact configured menu path for User Wise Transactions List |
| 2194 | What is User Wise Transactions List? | chat: configured purpose of User Wise Transactions List |
| 2195 | What filters are in User Wise Transactions List? | chat: configured report filters for User Wise Transactions List |
| 2196 | Show the User Wise Transactions List report | navigate: User Wise Transactions List; use existing report filters and Generate Report |
| 2197 | Take me to Pending Purchase Order to GRN | navigate: Pending Purchase Order to GRN |
| 2198 | Could you open Pending Purchase Order to GRN? | navigate: Pending Purchase Order to GRN |
| 2199 | Where is Pending Purchase Order to GRN? | chat: exact configured menu path for Pending Purchase Order to GRN |
| 2200 | What is Pending Purchase Order to GRN? | chat: configured purpose of Pending Purchase Order to GRN |
| 2201 | What filters are in Pending Purchase Order to GRN? | chat: configured report filters for Pending Purchase Order to GRN |
| 2202 | Show the Pending Purchase Order to GRN report | navigate: Pending Purchase Order to GRN; use existing report filters and Generate Report |
| 2203 | Take me to Pending Payables | navigate: Pending Payables |
| 2204 | Could you open Pending Payables? | navigate: Pending Payables |
| 2205 | Where is Pending Payables? | chat: exact configured menu path for Pending Payables |
| 2206 | What is Pending Payables? | chat: configured purpose of Pending Payables |
| 2207 | What filters are in Pending Payables? | chat: configured report filters for Pending Payables |
| 2208 | Show the Pending Payables report | navigate: Pending Payables; use existing report filters and Generate Report |
| 2209 | Take me to Purchase Invoice Register | navigate: Purchase Invoice Register |
| 2210 | Could you open Purchase Invoice Register? | navigate: Purchase Invoice Register |
| 2211 | Where is Purchase Invoice Register? | chat: exact configured menu path for Purchase Invoice Register |
| 2212 | What is Purchase Invoice Register? | chat: configured purpose of Purchase Invoice Register |
| 2213 | What filters are in Purchase Invoice Register? | chat: configured report filters for Purchase Invoice Register |
| 2214 | Show the Purchase Invoice Register report | navigate: Purchase Invoice Register; use existing report filters and Generate Report |
| 2215 | Take me to Purchase Invoice Itemwise Register | navigate: Purchase Invoice Itemwise Register |
| 2216 | Could you open Purchase Invoice Itemwise Register? | navigate: Purchase Invoice Itemwise Register |
| 2217 | Where is Purchase Invoice Itemwise Register? | chat: exact configured menu path for Purchase Invoice Itemwise Register |
| 2218 | What is Purchase Invoice Itemwise Register? | chat: configured purpose of Purchase Invoice Itemwise Register |
| 2219 | What filters are in Purchase Invoice Itemwise Register? | chat: configured report filters for Purchase Invoice Itemwise Register |
| 2220 | Show the Purchase Invoice Itemwise Register report | navigate: Purchase Invoice Itemwise Register; use existing report filters and Generate Report |
| 2221 | Take me to Sales Register | navigate: Sales Register |
| 2222 | Could you open Sales Register? | navigate: Sales Register |
| 2223 | Where is Sales Register? | chat: exact configured menu path for Sales Register |
| 2224 | What is Sales Register? | chat: configured purpose of Sales Register |
| 2225 | What filters are in Sales Register? | chat: configured report filters for Sales Register |
| 2226 | Show the Sales Register report | navigate: Sales Register; use existing report filters and Generate Report |
| 2227 | Take me to Enquiry Register | navigate: Enquiry Register |
| 2228 | Could you open Enquiry Register? | navigate: Enquiry Register |
| 2229 | Where is Enquiry Register? | chat: exact configured menu path for Enquiry Register |
| 2230 | What is Enquiry Register? | chat: configured purpose of Enquiry Register |
| 2231 | What filters are in Enquiry Register? | chat: configured report filters for Enquiry Register |
| 2232 | Show the Enquiry Register report | navigate: Enquiry Register; use existing report filters and Generate Report |
| 2233 | Take me to Sales Order Register | navigate: Sales Order Register |
| 2234 | Could you open Sales Order Register? | navigate: Sales Order Register |
| 2235 | Where is Sales Order Register? | chat: exact configured menu path for Sales Order Register |
| 2236 | What is Sales Order Register? | chat: configured purpose of Sales Order Register |
| 2237 | What filters are in Sales Order Register? | chat: configured report filters for Sales Order Register |
| 2238 | Show the Sales Order Register report | navigate: Sales Order Register; use existing report filters and Generate Report |
| 2239 | Take me to Sales Register Headerwise | navigate: Sales Register Headerwise |
| 2240 | Could you open Sales Register Headerwise? | navigate: Sales Register Headerwise |
| 2241 | Where is Sales Register Headerwise? | chat: exact configured menu path for Sales Register Headerwise |
| 2242 | What is Sales Register Headerwise? | chat: configured purpose of Sales Register Headerwise |
| 2243 | What filters are in Sales Register Headerwise? | chat: configured report filters for Sales Register Headerwise |
| 2244 | Show the Sales Register Headerwise report | navigate: Sales Register Headerwise; use existing report filters and Generate Report |
| 2245 | Take me to Sales Quotation Register | navigate: Sales Quotation Register |
| 2246 | Could you open Sales Quotation Register? | navigate: Sales Quotation Register |
| 2247 | Where is Sales Quotation Register? | chat: exact configured menu path for Sales Quotation Register |
| 2248 | What is Sales Quotation Register? | chat: configured purpose of Sales Quotation Register |
| 2249 | What filters are in Sales Quotation Register? | chat: configured report filters for Sales Quotation Register |
| 2250 | Show the Sales Quotation Register report | navigate: Sales Quotation Register; use existing report filters and Generate Report |
| 2251 | Take me to Sales Order Created & Closed | navigate: Sales Order Created & Closed |
| 2252 | Could you open Sales Order Created & Closed? | navigate: Sales Order Created & Closed |
| 2253 | Where is Sales Order Created & Closed? | chat: exact configured menu path for Sales Order Created & Closed |
| 2254 | What is Sales Order Created & Closed? | chat: configured purpose of Sales Order Created & Closed |
| 2255 | What filters are in Sales Order Created & Closed? | chat: configured report filters for Sales Order Created & Closed |
| 2256 | Show the Sales Order Created & Closed report | navigate: Sales Order Created & Closed; use existing report filters and Generate Report |
| 2257 | Take me to Sales Quotation Register Headerwise | navigate: Sales Quotation Register Headerwise |
| 2258 | Could you open Sales Quotation Register Headerwise? | navigate: Sales Quotation Register Headerwise |
| 2259 | Where is Sales Quotation Register Headerwise? | chat: exact configured menu path for Sales Quotation Register Headerwise |
| 2260 | What is Sales Quotation Register Headerwise? | chat: configured purpose of Sales Quotation Register Headerwise |
| 2261 | What filters are in Sales Quotation Register Headerwise? | chat: configured report filters for Sales Quotation Register Headerwise |
| 2262 | Show the Sales Quotation Register Headerwise report | navigate: Sales Quotation Register Headerwise; use existing report filters and Generate Report |
| 2263 | Take me to Sales Order Created & Closed Headerwise | navigate: Sales Order Created & Closed Headerwise |
| 2264 | Could you open Sales Order Created & Closed Headerwise? | navigate: Sales Order Created & Closed Headerwise |
| 2265 | Where is Sales Order Created & Closed Headerwise? | chat: exact configured menu path for Sales Order Created & Closed Headerwise |
| 2266 | What is Sales Order Created & Closed Headerwise? | chat: configured purpose of Sales Order Created & Closed Headerwise |
| 2267 | What filters are in Sales Order Created & Closed Headerwise? | chat: configured report filters for Sales Order Created & Closed Headerwise |
| 2268 | Show the Sales Order Created & Closed Headerwise report | navigate: Sales Order Created & Closed Headerwise; use existing report filters and Generate Report |
| 2269 | Take me to Credit Note Register | navigate: Credit Note Register |
| 2270 | Could you open Credit Note Register? | navigate: Credit Note Register |
| 2271 | Where is Credit Note Register? | chat: exact configured menu path for Credit Note Register |
| 2272 | What is Credit Note Register? | chat: configured purpose of Credit Note Register |
| 2273 | What filters are in Credit Note Register? | chat: configured report filters for Credit Note Register |
| 2274 | Show the Credit Note Register report | navigate: Credit Note Register; use existing report filters and Generate Report |
| 2275 | Take me to Proforma Invoice Register | navigate: Proforma Invoice Register |
| 2276 | Could you open Proforma Invoice Register? | navigate: Proforma Invoice Register |
| 2277 | Where is Proforma Invoice Register? | chat: exact configured menu path for Proforma Invoice Register |
| 2278 | What is Proforma Invoice Register? | chat: configured purpose of Proforma Invoice Register |
| 2279 | What filters are in Proforma Invoice Register? | chat: configured report filters for Proforma Invoice Register |
| 2280 | Show the Proforma Invoice Register report | navigate: Proforma Invoice Register; use existing report filters and Generate Report |
| 2281 | Take me to Pending Sales Order for Work Order | navigate: Pending Sales Order for Work Order |
| 2282 | Could you open Pending Sales Order for Work Order? | navigate: Pending Sales Order for Work Order |
| 2283 | Where is Pending Sales Order for Work Order? | chat: exact configured menu path for Pending Sales Order for Work Order |
| 2284 | What is Pending Sales Order for Work Order? | chat: configured purpose of Pending Sales Order for Work Order |
| 2285 | What filters are in Pending Sales Order for Work Order? | chat: configured report filters for Pending Sales Order for Work Order |
| 2286 | Show the Pending Sales Order for Work Order report | navigate: Pending Sales Order for Work Order; use existing report filters and Generate Report |
| 2287 | Take me to Pending Sales Order for Invoice | navigate: Pending Sales Order for Invoice |
| 2288 | Could you open Pending Sales Order for Invoice? | navigate: Pending Sales Order for Invoice |
| 2289 | Where is Pending Sales Order for Invoice? | chat: exact configured menu path for Pending Sales Order for Invoice |
| 2290 | What is Pending Sales Order for Invoice? | chat: configured purpose of Pending Sales Order for Invoice |
| 2291 | What filters are in Pending Sales Order for Invoice? | chat: configured report filters for Pending Sales Order for Invoice |
| 2292 | Show the Pending Sales Order for Invoice report | navigate: Pending Sales Order for Invoice; use existing report filters and Generate Report |
| 2293 | Take me to Pending Enquiry For QUotation | navigate: Pending Enquiry For QUotation |
| 2294 | Could you open Pending Enquiry For QUotation? | navigate: Pending Enquiry For QUotation |
| 2295 | Where is Pending Enquiry For QUotation? | chat: exact configured menu path for Pending Enquiry For QUotation |
| 2296 | What is Pending Enquiry For QUotation? | chat: configured purpose of Pending Enquiry For QUotation |
| 2297 | What filters are in Pending Enquiry For QUotation? | chat: configured report filters for Pending Enquiry For QUotation |
| 2298 | Show the Pending Enquiry For QUotation report | navigate: Pending Enquiry For QUotation; use existing report filters and Generate Report |
| 2299 | Take me to Pending Receivables | navigate: Pending Receivables |
| 2300 | Could you open Pending Receivables? | navigate: Pending Receivables |
| 2301 | Where is Pending Receivables? | chat: exact configured menu path for Pending Receivables |
| 2302 | What is Pending Receivables? | chat: configured purpose of Pending Receivables |
| 2303 | What filters are in Pending Receivables? | chat: configured report filters for Pending Receivables |
| 2304 | Show the Pending Receivables report | navigate: Pending Receivables; use existing report filters and Generate Report |
| 2305 | Take me to DC Register Headerwise | navigate: DC Register Headerwise |
| 2306 | Could you open DC Register Headerwise? | navigate: DC Register Headerwise |
| 2307 | Where is DC Register Headerwise? | chat: exact configured menu path for DC Register Headerwise |
| 2308 | What is DC Register Headerwise? | chat: configured purpose of DC Register Headerwise |
| 2309 | What filters are in DC Register Headerwise? | chat: configured report filters for DC Register Headerwise |
| 2310 | Show the DC Register Headerwise report | navigate: DC Register Headerwise; use existing report filters and Generate Report |
| 2311 | Take me to DC Register | navigate: DC Register |
| 2312 | Could you open DC Register? | navigate: DC Register |
| 2313 | Where is DC Register? | chat: exact configured menu path for DC Register |
| 2314 | What is DC Register? | chat: configured purpose of DC Register |
| 2315 | What filters are in DC Register? | chat: configured report filters for DC Register |
| 2316 | Show the DC Register report | navigate: DC Register; use existing report filters and Generate Report |
| 2317 | Take me to Pending Work Order for Production Output | navigate: Pending Work Order for Production Output |
| 2318 | Could you open Pending Work Order for Production Output? | navigate: Pending Work Order for Production Output |
| 2319 | Where is Pending Work Order for Production Output? | chat: exact configured menu path for Pending Work Order for Production Output |
| 2320 | What is Pending Work Order for Production Output? | chat: configured purpose of Pending Work Order for Production Output |
| 2321 | What filters are in Pending Work Order for Production Output? | chat: configured report filters for Pending Work Order for Production Output |
| 2322 | Show the Pending Work Order for Production Output report | navigate: Pending Work Order for Production Output; use existing report filters and Generate Report |
| 2323 | Take me to Pending Outsource DC to Receipt | navigate: Pending Outsource DC to Receipt |
| 2324 | Could you open Pending Outsource DC to Receipt? | navigate: Pending Outsource DC to Receipt |
| 2325 | Where is Pending Outsource DC to Receipt? | chat: exact configured menu path for Pending Outsource DC to Receipt |
| 2326 | What is Pending Outsource DC to Receipt? | chat: configured purpose of Pending Outsource DC to Receipt |
| 2327 | What filters are in Pending Outsource DC to Receipt? | chat: configured report filters for Pending Outsource DC to Receipt |
| 2328 | Show the Pending Outsource DC to Receipt report | navigate: Pending Outsource DC to Receipt; use existing report filters and Generate Report |
| 2329 | Take me to Outsource DC Register Headerwise | navigate: Outsource DC Register Headerwise |
| 2330 | Could you open Outsource DC Register Headerwise? | navigate: Outsource DC Register Headerwise |
| 2331 | Where is Outsource DC Register Headerwise? | chat: exact configured menu path for Outsource DC Register Headerwise |
| 2332 | What is Outsource DC Register Headerwise? | chat: configured purpose of Outsource DC Register Headerwise |
| 2333 | What filters are in Outsource DC Register Headerwise? | chat: configured report filters for Outsource DC Register Headerwise |
| 2334 | Show the Outsource DC Register Headerwise report | navigate: Outsource DC Register Headerwise; use existing report filters and Generate Report |
| 2335 | Take me to Outsource DC Register | navigate: Outsource DC Register |
| 2336 | Could you open Outsource DC Register? | navigate: Outsource DC Register |
| 2337 | Where is Outsource DC Register? | chat: exact configured menu path for Outsource DC Register |
| 2338 | What is Outsource DC Register? | chat: configured purpose of Outsource DC Register |
| 2339 | What filters are in Outsource DC Register? | chat: configured report filters for Outsource DC Register |
| 2340 | Show the Outsource DC Register report | navigate: Outsource DC Register; use existing report filters and Generate Report |
| 2341 | Take me to Outsource DC Register Created to Closed | navigate: Outsource DC Register Created to Closed |
| 2342 | Could you open Outsource DC Register Created to Closed? | navigate: Outsource DC Register Created to Closed |
| 2343 | Where is Outsource DC Register Created to Closed? | chat: exact configured menu path for Outsource DC Register Created to Closed |
| 2344 | What is Outsource DC Register Created to Closed? | chat: configured purpose of Outsource DC Register Created to Closed |
| 2345 | What filters are in Outsource DC Register Created to Closed? | chat: configured report filters for Outsource DC Register Created to Closed |
| 2346 | Show the Outsource DC Register Created to Closed report | navigate: Outsource DC Register Created to Closed; use existing report filters and Generate Report |
| 2347 | Take me to Outsource Receipt Register | navigate: Outsource Receipt Register |
| 2348 | Could you open Outsource Receipt Register? | navigate: Outsource Receipt Register |
| 2349 | Where is Outsource Receipt Register? | chat: exact configured menu path for Outsource Receipt Register |
| 2350 | What is Outsource Receipt Register? | chat: configured purpose of Outsource Receipt Register |
| 2351 | What filters are in Outsource Receipt Register? | chat: configured report filters for Outsource Receipt Register |
| 2352 | Show the Outsource Receipt Register report | navigate: Outsource Receipt Register; use existing report filters and Generate Report |
| 2353 | Take me to Rejection Note Register | navigate: Rejection Note Register |
| 2354 | Could you open Rejection Note Register? | navigate: Rejection Note Register |
| 2355 | Where is Rejection Note Register? | chat: exact configured menu path for Rejection Note Register |
| 2356 | What is Rejection Note Register? | chat: configured purpose of Rejection Note Register |
| 2357 | What filters are in Rejection Note Register? | chat: configured report filters for Rejection Note Register |
| 2358 | Show the Rejection Note Register report | navigate: Rejection Note Register; use existing report filters and Generate Report |
| 2359 | Take me to Pending Jobwork Inward for Quality | navigate: Pending Jobwork Inward for Quality |
| 2360 | Could you open Pending Jobwork Inward for Quality? | navigate: Pending Jobwork Inward for Quality |
| 2361 | Where is Pending Jobwork Inward for Quality? | chat: exact configured menu path for Pending Jobwork Inward for Quality |
| 2362 | What is Pending Jobwork Inward for Quality? | chat: configured purpose of Pending Jobwork Inward for Quality |
| 2363 | What filters are in Pending Jobwork Inward for Quality? | chat: configured report filters for Pending Jobwork Inward for Quality |
| 2364 | Show the Pending Jobwork Inward for Quality report | navigate: Pending Jobwork Inward for Quality; use existing report filters and Generate Report |
| 2365 | Take me to Executed Sales Order Register | navigate: Executed Sales Order Register |
| 2366 | Could you open Executed Sales Order Register? | navigate: Executed Sales Order Register |
| 2367 | Where is Executed Sales Order Register? | chat: exact configured menu path for Executed Sales Order Register |
| 2368 | What is Executed Sales Order Register? | chat: configured purpose of Executed Sales Order Register |
| 2369 | What filters are in Executed Sales Order Register? | chat: configured report filters for Executed Sales Order Register |
| 2370 | Show the Executed Sales Order Register report | navigate: Executed Sales Order Register; use existing report filters and Generate Report |
| 2371 | Take me to Terminated Sales Order Register | navigate: Terminated Sales Order Register |
| 2372 | Could you open Terminated Sales Order Register? | navigate: Terminated Sales Order Register |
| 2373 | Where is Terminated Sales Order Register? | chat: exact configured menu path for Terminated Sales Order Register |
| 2374 | What is Terminated Sales Order Register? | chat: configured purpose of Terminated Sales Order Register |
| 2375 | What filters are in Terminated Sales Order Register? | chat: configured report filters for Terminated Sales Order Register |
| 2376 | Show the Terminated Sales Order Register report | navigate: Terminated Sales Order Register; use existing report filters and Generate Report |
| 2377 | Take me to Project Order Register | navigate: Project Order Register |
| 2378 | Could you open Project Order Register? | navigate: Project Order Register |
| 2379 | Where is Project Order Register? | chat: exact configured menu path for Project Order Register |
| 2380 | What is Project Order Register? | chat: configured purpose of Project Order Register |
| 2381 | What filters are in Project Order Register? | chat: configured report filters for Project Order Register |
| 2382 | Show the Project Order Register report | navigate: Project Order Register; use existing report filters and Generate Report |
| 2383 | Take me to Pending Project Order Register | navigate: Pending Project Order Register |
| 2384 | Could you open Pending Project Order Register? | navigate: Pending Project Order Register |
| 2385 | Where is Pending Project Order Register? | chat: exact configured menu path for Pending Project Order Register |
| 2386 | What is Pending Project Order Register? | chat: configured purpose of Pending Project Order Register |
| 2387 | What filters are in Pending Project Order Register? | chat: configured report filters for Pending Project Order Register |
| 2388 | Show the Pending Project Order Register report | navigate: Pending Project Order Register; use existing report filters and Generate Report |
| 2389 | Take me to Executed Purchase Order Register | navigate: Executed Purchase Order Register |
| 2390 | Could you open Executed Purchase Order Register? | navigate: Executed Purchase Order Register |
| 2391 | Where is Executed Purchase Order Register? | chat: exact configured menu path for Executed Purchase Order Register |
| 2392 | What is Executed Purchase Order Register? | chat: configured purpose of Executed Purchase Order Register |
| 2393 | What filters are in Executed Purchase Order Register? | chat: configured report filters for Executed Purchase Order Register |
| 2394 | Show the Executed Purchase Order Register report | navigate: Executed Purchase Order Register; use existing report filters and Generate Report |
| 2395 | Take me to Terminated Purchase Order Register | navigate: Terminated Purchase Order Register |
| 2396 | Could you open Terminated Purchase Order Register? | navigate: Terminated Purchase Order Register |
| 2397 | Where is Terminated Purchase Order Register? | chat: exact configured menu path for Terminated Purchase Order Register |
| 2398 | What is Terminated Purchase Order Register? | chat: configured purpose of Terminated Purchase Order Register |
| 2399 | What filters are in Terminated Purchase Order Register? | chat: configured report filters for Terminated Purchase Order Register |
| 2400 | Show the Terminated Purchase Order Register report | navigate: Terminated Purchase Order Register; use existing report filters and Generate Report |
| 2401 | Take me to Procurement Registers | navigate: Procurement Registers |
| 2402 | Could you open Procurement Registers? | navigate: Procurement Registers |
| 2403 | Where is Procurement Registers? | chat: exact configured menu path for Procurement Registers |
| 2404 | What is Procurement Registers? | chat: configured purpose of Procurement Registers |
| 2405 | What filters are in Procurement Registers? | chat: configured report filters for Procurement Registers |
| 2406 | Show the Procurement Registers report | navigate: Procurement Registers; use existing report filters and Generate Report |
| 2407 | Take me to Planned Vs Work Orders | navigate: Planned Vs Work Orders |
| 2408 | Could you open Planned Vs Work Orders? | navigate: Planned Vs Work Orders |
| 2409 | Where is Planned Vs Work Orders? | chat: exact configured menu path for Planned Vs Work Orders |
| 2410 | What is Planned Vs Work Orders? | chat: configured purpose of Planned Vs Work Orders |
| 2411 | What filters are in Planned Vs Work Orders? | chat: configured report filters for Planned Vs Work Orders |
| 2412 | Show the Planned Vs Work Orders report | navigate: Planned Vs Work Orders; use existing report filters and Generate Report |
| 2413 | Take me to Procurement Vs Planned | navigate: Procurement Vs Planned |
| 2414 | Could you open Procurement Vs Planned? | navigate: Procurement Vs Planned |
| 2415 | Where is Procurement Vs Planned? | chat: exact configured menu path for Procurement Vs Planned |
| 2416 | What is Procurement Vs Planned? | chat: configured purpose of Procurement Vs Planned |
| 2417 | What filters are in Procurement Vs Planned? | chat: configured report filters for Procurement Vs Planned |
| 2418 | Show the Procurement Vs Planned report | navigate: Procurement Vs Planned; use existing report filters and Generate Report |
| 2419 | Take me to Project Execution Vs Planned | navigate: Project Execution Vs Planned |
| 2420 | Could you open Project Execution Vs Planned? | navigate: Project Execution Vs Planned |
| 2421 | Where is Project Execution Vs Planned? | chat: exact configured menu path for Project Execution Vs Planned |
| 2422 | What is Project Execution Vs Planned? | chat: configured purpose of Project Execution Vs Planned |
| 2423 | What filters are in Project Execution Vs Planned? | chat: configured report filters for Project Execution Vs Planned |
| 2424 | Show the Project Execution Vs Planned report | navigate: Project Execution Vs Planned; use existing report filters and Generate Report |
| 2425 | Take me to Dispatch Vs Planned | navigate: Dispatch Vs Planned |
| 2426 | Could you open Dispatch Vs Planned? | navigate: Dispatch Vs Planned |
| 2427 | Where is Dispatch Vs Planned? | chat: exact configured menu path for Dispatch Vs Planned |
| 2428 | What is Dispatch Vs Planned? | chat: configured purpose of Dispatch Vs Planned |
| 2429 | What filters are in Dispatch Vs Planned? | chat: configured report filters for Dispatch Vs Planned |
| 2430 | Show the Dispatch Vs Planned report | navigate: Dispatch Vs Planned; use existing report filters and Generate Report |
| 2431 | Take me to Production Vs Planned | navigate: Production Vs Planned |
| 2432 | Could you open Production Vs Planned? | navigate: Production Vs Planned |
| 2433 | Where is Production Vs Planned? | chat: exact configured menu path for Production Vs Planned |
| 2434 | What is Production Vs Planned? | chat: configured purpose of Production Vs Planned |
| 2435 | What filters are in Production Vs Planned? | chat: configured report filters for Production Vs Planned |
| 2436 | Show the Production Vs Planned report | navigate: Production Vs Planned; use existing report filters and Generate Report |
| 2437 | Take me to Material Issue Register | navigate: Material Issue Register |
| 2438 | Could you open Material Issue Register? | navigate: Material Issue Register |
| 2439 | Where is Material Issue Register? | chat: exact configured menu path for Material Issue Register |
| 2440 | What is Material Issue Register? | chat: configured purpose of Material Issue Register |
| 2441 | What filters are in Material Issue Register? | chat: configured report filters for Material Issue Register |
| 2442 | Show the Material Issue Register report | navigate: Material Issue Register; use existing report filters and Generate Report |
| 2443 | Take me to Jobwork Receipt Register | navigate: Jobwork Receipt Register |
| 2444 | Could you open Jobwork Receipt Register? | navigate: Jobwork Receipt Register |
| 2445 | Where is Jobwork Receipt Register? | chat: exact configured menu path for Jobwork Receipt Register |
| 2446 | What is Jobwork Receipt Register? | chat: configured purpose of Jobwork Receipt Register |
| 2447 | What filters are in Jobwork Receipt Register? | chat: configured report filters for Jobwork Receipt Register |
| 2448 | Show the Jobwork Receipt Register report | navigate: Jobwork Receipt Register; use existing report filters and Generate Report |
| 2449 | Take me to BOM Register | navigate: BOM Register |
| 2450 | Could you open BOM Register? | navigate: BOM Register |
| 2451 | Where is BOM Register? | chat: exact configured menu path for BOM Register |
| 2452 | What is BOM Register? | chat: configured purpose of BOM Register |
| 2453 | What filters are in BOM Register? | chat: configured report filters for BOM Register |
| 2454 | Show the BOM Register report | navigate: BOM Register; use existing report filters and Generate Report |
| 2455 | Take me to Production Register | navigate: Production Register |
| 2456 | Could you open Production Register? | navigate: Production Register |
| 2457 | Where is Production Register? | chat: exact configured menu path for Production Register |
| 2458 | What is Production Register? | chat: configured purpose of Production Register |
| 2459 | What filters are in Production Register? | chat: configured report filters for Production Register |
| 2460 | Show the Production Register report | navigate: Production Register; use existing report filters and Generate Report |
| 2461 | Take me to Inward QC Status Register | navigate: Inward QC Status Register |
| 2462 | Could you open Inward QC Status Register? | navigate: Inward QC Status Register |
| 2463 | Where is Inward QC Status Register? | chat: exact configured menu path for Inward QC Status Register |
| 2464 | What is Inward QC Status Register? | chat: configured purpose of Inward QC Status Register |
| 2465 | What filters are in Inward QC Status Register? | chat: configured report filters for Inward QC Status Register |
| 2466 | Show the Inward QC Status Register report | navigate: Inward QC Status Register; use existing report filters and Generate Report |
| 2467 | Take me to In-process QC Status Register | navigate: In-process QC Status Register |
| 2468 | Could you open In-process QC Status Register? | navigate: In-process QC Status Register |
| 2469 | Where is In-process QC Status Register? | chat: exact configured menu path for In-process QC Status Register |
| 2470 | What is In-process QC Status Register? | chat: configured purpose of In-process QC Status Register |
| 2471 | What filters are in In-process QC Status Register? | chat: configured report filters for In-process QC Status Register |
| 2472 | Show the In-process QC Status Register report | navigate: In-process QC Status Register; use existing report filters and Generate Report |
| 2473 | Take me to Outward QC Status Register | navigate: Outward QC Status Register |
| 2474 | Could you open Outward QC Status Register? | navigate: Outward QC Status Register |
| 2475 | Where is Outward QC Status Register? | chat: exact configured menu path for Outward QC Status Register |
| 2476 | What is Outward QC Status Register? | chat: configured purpose of Outward QC Status Register |
| 2477 | What filters are in Outward QC Status Register? | chat: configured report filters for Outward QC Status Register |
| 2478 | Show the Outward QC Status Register report | navigate: Outward QC Status Register; use existing report filters and Generate Report |
| 2479 | Take me to Job Work QC Register | navigate: Job Work QC Register |
| 2480 | Could you open Job Work QC Register? | navigate: Job Work QC Register |
| 2481 | Where is Job Work QC Register? | chat: exact configured menu path for Job Work QC Register |
| 2482 | What is Job Work QC Register? | chat: configured purpose of Job Work QC Register |
| 2483 | What filters are in Job Work QC Register? | chat: configured report filters for Job Work QC Register |
| 2484 | Show the Job Work QC Register report | navigate: Job Work QC Register; use existing report filters and Generate Report |
| 2485 | Take me to Stock List | navigate: Stock List |
| 2486 | Could you open Stock List? | navigate: Stock List |
| 2487 | Where is Stock List? | chat: exact configured menu path for Stock List |
| 2488 | What is Stock List? | chat: configured purpose of Stock List |
| 2489 | What filters are in Stock List? | chat: configured report filters for Stock List |
| 2490 | Show the Stock List report | navigate: Stock List; use existing report filters and Generate Report |
| 2491 | Take me to Inventory Ageing | navigate: Inventory Ageing |
| 2492 | Could you open Inventory Ageing? | navigate: Inventory Ageing |
| 2493 | Where is Inventory Ageing? | chat: exact configured menu path for Inventory Ageing |
| 2494 | What is Inventory Ageing? | chat: configured purpose of Inventory Ageing |
| 2495 | What filters are in Inventory Ageing? | chat: configured report filters for Inventory Ageing |
| 2496 | Show the Inventory Ageing report | navigate: Inventory Ageing; use existing report filters and Generate Report |
| 2497 | Take me to Stock Valuation | navigate: Stock Valuation |
| 2498 | Could you open Stock Valuation? | navigate: Stock Valuation |
| 2499 | Where is Stock Valuation? | chat: exact configured menu path for Stock Valuation |
| 2500 | What is Stock Valuation? | chat: configured purpose of Stock Valuation |
| 2501 | What filters are in Stock Valuation? | chat: configured report filters for Stock Valuation |
| 2502 | Show the Stock Valuation report | navigate: Stock Valuation; use existing report filters and Generate Report |
| 2503 | Take me to WIP Stock | navigate: WIP Stock |
| 2504 | Could you open WIP Stock? | navigate: WIP Stock |
| 2505 | Where is WIP Stock? | chat: exact configured menu path for WIP Stock |
| 2506 | What is WIP Stock? | chat: configured purpose of WIP Stock |
| 2507 | What filters are in WIP Stock? | chat: configured report filters for WIP Stock |
| 2508 | Show the WIP Stock report | navigate: WIP Stock; use existing report filters and Generate Report |
| 2509 | Take me to Work-Order-Wise Order | navigate: Work-Order-Wise Order |
| 2510 | Could you open Work-Order-Wise Order? | navigate: Work-Order-Wise Order |
| 2511 | Where is Work-Order-Wise Order? | chat: exact configured menu path for Work-Order-Wise Order |
| 2512 | What is Work-Order-Wise Order? | chat: configured purpose of Work-Order-Wise Order |
| 2513 | What filters are in Work-Order-Wise Order? | chat: configured report filters for Work-Order-Wise Order |
| 2514 | Show the Work-Order-Wise Order report | navigate: Work-Order-Wise Order; use existing report filters and Generate Report |
| 2515 | Take me to Work Order Status | navigate: Work Order Status |
| 2516 | Could you open Work Order Status? | navigate: Work Order Status |
| 2517 | Where is Work Order Status? | chat: exact configured menu path for Work Order Status |
| 2518 | What is Work Order Status? | chat: configured purpose of Work Order Status |
| 2519 | What filters are in Work Order Status? | chat: configured report filters for Work Order Status |
| 2520 | Show the Work Order Status report | navigate: Work Order Status; use existing report filters and Generate Report |
| 2521 | Take me to Daily Production Report | navigate: Daily Production Report |
| 2522 | Could you open Daily Production Report? | navigate: Daily Production Report |
| 2523 | Where is Daily Production Report? | chat: exact configured menu path for Daily Production Report |
| 2524 | What is Daily Production Report? | chat: configured purpose of Daily Production Report |
| 2525 | What filters are in Daily Production Report? | chat: configured report filters for Daily Production Report |
| 2526 | Show the Daily Production Report report | navigate: Daily Production Report; use existing report filters and Generate Report |
| 2527 | Take me to Excess Consumption Register | navigate: Excess Consumption Register |
| 2528 | Could you open Excess Consumption Register? | navigate: Excess Consumption Register |
| 2529 | Where is Excess Consumption Register? | chat: exact configured menu path for Excess Consumption Register |
| 2530 | What is Excess Consumption Register? | chat: configured purpose of Excess Consumption Register |
| 2531 | What filters are in Excess Consumption Register? | chat: configured report filters for Excess Consumption Register |
| 2532 | Show the Excess Consumption Register report | navigate: Excess Consumption Register; use existing report filters and Generate Report |
| 2533 | Take me to Short Consumption Register | navigate: Short Consumption Register |
| 2534 | Could you open Short Consumption Register? | navigate: Short Consumption Register |
| 2535 | Where is Short Consumption Register? | chat: exact configured menu path for Short Consumption Register |
| 2536 | What is Short Consumption Register? | chat: configured purpose of Short Consumption Register |
| 2537 | What filters are in Short Consumption Register? | chat: configured report filters for Short Consumption Register |
| 2538 | Show the Short Consumption Register report | navigate: Short Consumption Register; use existing report filters and Generate Report |
| 2539 | Take me to Consumption Against WO | navigate: Consumption Against WO |
| 2540 | Could you open Consumption Against WO? | navigate: Consumption Against WO |
| 2541 | Where is Consumption Against WO? | chat: exact configured menu path for Consumption Against WO |
| 2542 | What is Consumption Against WO? | chat: configured purpose of Consumption Against WO |
| 2543 | What filters are in Consumption Against WO? | chat: configured report filters for Consumption Against WO |
| 2544 | Show the Consumption Against WO report | navigate: Consumption Against WO; use existing report filters and Generate Report |
| 2545 | Take me to Enquiry Mail | navigate: Enquiry Mail |
| 2546 | Could you open Enquiry Mail? | navigate: Enquiry Mail |
| 2547 | Where is Enquiry Mail? | chat: exact configured menu path for Enquiry Mail |
| 2548 | What is Enquiry Mail? | chat: configured purpose of Enquiry Mail |
| 2549 | Take me to Follow-up | navigate: Follow-up |
| 2550 | Could you open Follow-up? | navigate: Follow-up |
| 2551 | Where is Follow-up? | chat: exact configured menu path for Follow-up |
| 2552 | What is Follow-up? | chat: configured purpose of Follow-up |
| 2553 | Take me to Reorder Planning | navigate: Reorder Planning |
| 2554 | Could you open Reorder Planning? | navigate: Reorder Planning |
| 2555 | Where is Reorder Planning? | chat: exact configured menu path for Reorder Planning |
| 2556 | What is Reorder Planning? | chat: configured purpose of Reorder Planning |
| 2557 | Take me to Receivables Ageing | navigate: Receivables Ageing |
| 2558 | Could you open Receivables Ageing? | navigate: Receivables Ageing |
| 2559 | Where is Receivables Ageing? | chat: exact configured menu path for Receivables Ageing |
| 2560 | What is Receivables Ageing? | chat: configured purpose of Receivables Ageing |
| 2561 | Take me to Collection Follow-ups | navigate: Collection Follow-ups |
| 2562 | Could you open Collection Follow-ups? | navigate: Collection Follow-ups |
| 2563 | Where is Collection Follow-ups? | chat: exact configured menu path for Collection Follow-ups |
| 2564 | What is Collection Follow-ups? | chat: configured purpose of Collection Follow-ups |
| 2565 | Take me to Customer Statements | navigate: Customer Statements |
| 2566 | Could you open Customer Statements? | navigate: Customer Statements |
| 2567 | Where is Customer Statements? | chat: exact configured menu path for Customer Statements |
| 2568 | What is Customer Statements? | chat: configured purpose of Customer Statements |
| 2569 | Take me to User Roles | navigate: User Roles |
| 2570 | Could you open User Roles? | navigate: User Roles |
| 2571 | Where is User Roles? | chat: exact configured menu path for User Roles |
| 2572 | What is User Roles? | chat: configured purpose of User Roles |
| 2573 | Take me to Modules | navigate: Modules |
| 2574 | Could you open Modules? | navigate: Modules |
| 2575 | Where is Modules? | chat: exact configured menu path for Modules |
| 2576 | What is Modules? | chat: configured purpose of Modules |
| 2577 | Take me to Masters | navigate: Masters |
| 2578 | Could you open Masters? | navigate: Masters |
| 2579 | Where is Masters? | chat: exact configured menu path for Masters |
| 2580 | What is Masters? | chat: configured purpose of Masters |
| 2581 | Take me to Transactions | navigate: Transactions |
| 2582 | Could you open Transactions? | navigate: Transactions |
| 2583 | Where is Transactions? | chat: exact configured menu path for Transactions |
| 2584 | What is Transactions? | chat: configured purpose of Transactions |
| 2585 | Take me to Reports | navigate: Reports |
| 2586 | Could you open Reports? | navigate: Reports |
| 2587 | Where is Reports? | chat: exact configured menu path for Reports |
| 2588 | What is Reports? | chat: configured purpose of Reports |
| 2589 | Take me to Menu | navigate: Menu |
| 2590 | Could you open Menu? | navigate: Menu |
| 2591 | Where is Menu? | chat: exact configured menu path for Menu |
| 2592 | What is Menu? | chat: configured purpose of Menu |
| 2593 | Take me to Database Backup | navigate: Database Backup |
| 2594 | Could you open Database Backup? | navigate: Database Backup |
| 2595 | Where is Database Backup? | chat: exact configured menu path for Database Backup |
| 2596 | What is Database Backup? | chat: configured purpose of Database Backup |
| 2597 | Take me to Users | navigate: Users |
| 2598 | Could you open Users? | navigate: Users |
| 2599 | Where is Users? | chat: exact configured menu path for Users |
| 2600 | What is Users? | chat: configured purpose of Users |
| 2601 | Take me to Workflow Guide | navigate: Workflow Guide |
| 2602 | Could you open Workflow Guide? | navigate: Workflow Guide |
| 2603 | Where is Workflow Guide? | chat: exact configured menu path for Workflow Guide |
| 2604 | What is Workflow Guide? | chat: configured purpose of Workflow Guide |
| 2605 | Take me to Settings | navigate: Settings |
| 2606 | Could you open Settings? | navigate: Settings |
| 2607 | Where is Settings? | chat: exact configured menu path for Settings |
| 2608 | What is Settings? | chat: configured purpose of Settings |
| 2609 | Take me to Change Password | navigate: Change Password |
| 2610 | Could you open Change Password? | navigate: Change Password |
| 2611 | Where is Change Password? | chat: exact configured menu path for Change Password |
| 2612 | What is Change Password? | chat: configured purpose of Change Password |
| 2613 | Take me to Admin Control | navigate: Admin Control |
| 2614 | Could you open Admin Control? | navigate: Admin Control |
| 2615 | Where is Admin Control? | chat: exact configured menu path for Admin Control |
| 2616 | What is Admin Control? | chat: configured purpose of Admin Control |
