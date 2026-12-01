import {esc} from './core.js?v=20261126-paper-entry-1';

const scoreOptions = ['1 · 差', '2 · 偏差', '3 · 一般', '4 · 较好', '5 · 很好'];
const scores = {
 spirit: ['今天大部分时间都很疲倦。', '上午做事比较容易累。', '今天和平时差不多。', '白天大部分时间都挺有精神。', '今天从早到晚都觉得精力充足。'],
 sleep: ['昨晚几乎没睡着。', '夜里醒了几次，醒后很久才睡着。', '夜里醒过一次，后来又睡着了。', '基本睡了一整晚，醒来比较舒服。', '一觉睡到早上，醒来觉得休息得很足。'],
 appetite: ['今天几乎没有胃口。', '今天想吃的量比平时少。', '能照平时的量吃饭。', '到饭点有胃口，吃得比较舒服。', '今天几餐都很有食欲，吃饭很舒适。'],
 bowel: ['本人说今天排便很困难。', '本人说比平时费力些。', '本人说今天和往常差不多。', '本人说今天排便较顺畅。', '本人说今天很顺畅，排完很舒服。'],
 mood: ['本人说今天大半天心情很低落。', '本人说今天有一段时间比较烦躁。', '本人说今天心情和平时差不多。', '本人说今天多数时候比较放松。', '本人说今天心情舒畅，觉得很自在。'],
};

const actions = {
 diet: ['本人愿意简记午餐吃了什么。', '工作日午餐后记一次。'],
 movement: ['本人愿意记下当天做过的活动。', '做完当天的活动后记一次。'],
 emotion: ['本人愿意用一句话记下当下的感受。', '睡前想记录时写一句。'],
 rest: ['本人愿意记下上床和起床时间。', '起床后补记昨晚和今早的时间。'],
};

const guides = {
 actual_date: {
  how: '填第一次实际观察的日期。补录纸质记录时，照纸上记载的观察日期填。',
  example: '12 月 1 日做的首次观察，12 月 3 日补录，日期选 12 月 1 日。',
 },
 quote: {
  how: '记本人最在意的一件事，可以沿用原话。评分旁已经能看见打分。',
  example: '“我最想先记一周夜里醒几次，看看作息有没有规律。”',
 },
 entrySource: {
  how: '按这份观察的最初记录方式选择。',
  choices: [
   ['电子录入', '观察时直接在这张电子表里记录。'],
   ['纸质补录', '先写在纸表上，之后按原记录日期和内容录入。'],
  ],
 },
 paperNextDate: {
  how: '纸表已写明下一次约定时，照纸上日期填写。纸上空白可留空。',
  example: '纸上写“12 月 4 日电话联系”，这里选 12 月 4 日。',
 },
 paper_sync_followup: {
  how: '决定本次补录是否改动后续的回访排期。',
  choices: [
   ['留空', '补录上周纸表，接下来仍按已有约定联系。'],
   ['勾选', '双方确认需要以这次观察日期重新排期，可同时填写新约定。'],
  ],
 },
 recordedBy: {
  how: '核对默认带出的姓名。由同事代录时，按实际记录人修改。',
  example: '示例记录人填“李记录员”。',
 },
 photoStatus: {
  how: '记录本次是否拍过舌象。上传完成后会显示“已保存”。',
  choices: [
   ['已拍', '本次已有照片，已上传的可核对下面的图片。'],
   ['未拍', '本次只做了文字观察，没有实际拍照。'],
  ],
 },
 photoReference: {
  how: '已上传的照片会带出编号。已有外部照片时，可以填原记录上的编号。',
  example: '纸表的照片编号为 P003，就填 P003。',
 },
 photo_input: {
  how: '在档案已授权保存照片时，选择一种方式加入本次照片。',
  choices: [
   ['选择舌象照片', '本次照片已经存在手机相册，从相册选取。'],
   ['拍摄舌象', '本次还需要现场拍照，用手机相机拍摄。'],
  ],
 },
 gloss: {
  how: '在光线合适时，按课程观察口径记录舌面光泽。',
  choices: [
   ['好', '自然光下能清楚观察到光泽，按观察口径确认记为好。'],
   ['不好', '在相同光线下复看，按观察口径确认光泽不足。'],
   ['待定', '照片反光或光线太暗，无法确认。'],
  ],
 },
 strength: {
  how: '结合伸出、保持、收回的动作记录力度。只拿到静态照片时选待定。',
  choices: [
   ['好', '现场看清完整动作，记录员按课程口径确认记为好。'],
   ['不好', '例如现场观察到保持有困难，经复核按原表口径记为不好。'],
   ['待定', '只有照片，或没有看到完整动作。'],
  ],
 },
 source: {
  how: '说明力度观察来自哪里，便于下一次复核。',
  choices: [
   ['未观察', '本次收到了照片，尚未看本人做动作。'],
   ['现场动作观察', '当面看到伸出、保持和收回。'],
   ['本人描述', '只记录到本人说保持时比较费力。'],
  ],
 },
 coating: {
  how: '按原表观察口径核对苔象，可在观察补充里写清看到了哪一处。',
  choices: [
   ['好', '苔象看得清，按观察口径确认完整度记为好。'],
   ['不好', '复看后能明确记录一处缺或凹，按原表口径记为不好。'],
   ['待定', '取景只拍到局部，完整度看不清。'],
  ],
 },
 yinyang: {
  how: '光泽、力度和苔象完整度三项都明确后，按这张表的取二规则填写。',
  choices: [
   ['阳舌', '例如光泽好、力度好、苔象完整度不好。'],
   ['阴舌', '例如光泽不好、力度不好、苔象完整度好。'],
   ['待定', '例如光泽为待定，三判结果也留待定。'],
  ],
 },
 shape_elements: {
  how: '对照课程图谱，勾选本次确认的类别。确认有两个类别时可以同时勾选。',
  choices: [
   ['金', '对照后本次已确认记录为金形，勾金。'],
   ['木', '对照后本次已确认记录为木形，勾木。'],
   ['土', '对照后本次已确认记录为土形，勾土。'],
   ['水', '对照后本次已确认记录为水形，勾水。'],
  ],
 },
 form: {
  how: '填本次确认的形态组合。常用组合可以在下方点选。',
  example: '本次确认同时有金和木，组合填“金木”。',
 },
 shape_presets: {
  how: '点组合会同时勾选对应形态，并填入上面的组合框。',
  choices: [
   ['金木', '选中金、木，组合写入“金木”。'],
   ['木土', '选中木、土，组合写入“木土”。'],
   ['土水', '选中土、水，组合写入“土水”。'],
  ],
 },
 axis: {
  how: '按本次已核对的记录填写主轴。可以组合记录已经确认的项。',
  choices: [
   ['火扶正', '例如本次商定记录的主轴写了“火扶正”，勾这一项。'],
   ['土水固本', '本次主轴经核对记为“土水固本”，勾这一项。'],
   ['金木起势', '本次主轴经核对记为“金木起势”，勾这一项。'],
   ['待定', '观察刚完成，主轴还要与记录伙伴复核。'],
  ],
  example: '已有两个确认的主轴时分别勾选，页面会取消“待定”。',
 },
 observationNote: {
  how: '写清观察条件、看到的细节和需要复看的地方。',
  example: '“在窗边自然光下观察，舌缘拍清了。力度这次没有看到动作，下次补记。”',
 },
 plan_basis: {
  how: '结合本人希望跟进的问题，简要写下本次打算核对什么。',
  example: '“本人最想跟进夜里醒来的次数，先记录睡眠和方案执行情况，第 3 天再核对。”',
 },
 plan_decision: {
  how: '选当前已经确认的处理状态。',
  choices: [
   ['待填写', '方案还在讨论，先暂存观察。'],
   ['拟定', '第一套方案已有初步安排，正在记录。'],
   ['暂不安排', '本次做观察和记录，双方约定这次先不排产品。'],
   ['专业咨询', '本次先记录需向专业人员确认的问题。'],
  ],
 },
 plan_startDate: {
  how: '核对本套方案的实际约定开始日。系统带出的日期可以按约定自定。',
  example: '双方约好 12 月 2 日开始，就填 12 月 2 日。',
 },
 plan_endDate: {
  how: '填本套方案约定的结束日，核对结束日和开始日的先后。',
  example: '方案写明“12 月 2 日至 12 月 8 日”，这里填 12 月 8 日。',
 },
 plan_custom_dates: {
  how: '决定沿用系统日期，还是录入已有的特别约定。',
  choices: [
   ['留空', '照系统带出的本套方案日期执行记录。'],
   ['勾选', '双方另约了起止日，打开日期框录入约定。'],
  ],
 },
 product_group: {
  how: '分组可以帮你快速找到产品。切换分组会保留已经填过的字段。',
  choices: [
   ['金木起势', '查看金、火、木与可选调和项。'],
   ['土水固本', '查看土、火、水与可选调和项。'],
   ['全部产品', '查看本套方案中的全部产品行，便于最后核对。'],
  ],
 },
 add_plan_product: {
  how: '把本次已有约定、还没有出现在清单里的产品加进来。',
  choices: [
   ['睡眠兽', '原记录已有这项安排时，选中并点“添加”。'],
   ['其他产品（手填）', '清单里没有这个品名时，选这一项，再照原记录输入名称。'],
  ],
 },
 plan_product_status: {
  how: '逐项核对这份方案有没有安排。状态反映已经商定的内容。',
  choices: [
   ['待填写', '这一项还没确认，留待下次核对。'],
   ['拟用', '这项已有安排，接着照约定填写时间和数量。'],
   ['未用', '本套方案确定没有安排这一项。'],
  ],
 },
 plan_product_time: {
  how: '核对已经约定的使用时间，可以按原记录改写表里的时间。',
  example: '原记录写“晚餐后”，这里照原话填写“晚餐后”。',
 },
 plan_product_unit: {
  how: '核对该产品的计量单位。清单里的固定单位会带出，新增产品可以按包装填写。',
  example: '原记录以“袋”计量，这一栏记“袋”。',
 },
 plan_product_amount: {
  how: '按本次已经确认的每次用量录入，计量单位记在旁边的单位栏。',
  example: '原记录把用量写成“数字＋袋”，这里录原记录中的数字，单位栏填“袋”。',
 },
 plan_product_times: {
  how: '按已经约定的每日使用次数录入。',
  example: '原记录写“每日若干次”，把双方确认的次数填到这一栏。',
 },
 plan_product_note: {
  how: '补记这项产品单独需要核对的情况。',
  example: '“本次先记下品名和时间，下一次联系时对照原记录确认其余安排。”',
 },
 plan_note: {
  how: '记录整套方案需要交接的事。单个产品的说明可写在它自己的补充说明里。',
  example: '“第 3 天联系时询问能否按约定记录，遇到变化再记明细。”',
 },
 plan_image: {
  how: '按需要保存当前方案或打开已保存的版本。',
  choices: [
   ['保存并生成方案图片', '填好方案后点这里，保存当次填写并生成本套方案图片。'],
   ['查看已保存方案', '需要回看已有方案、按版本核对或截图时点这里。'],
  ],
 },
 nextDate: {
  how: '页面带出建议日期。和本人另外约定后，按双方确认的日子录入。',
  example: '双方约在 12 月 4 日联系，这里填 12 月 4 日。',
 },
 nextMethod: {
  how: '选择双方已经约好的联系渠道。',
  choices: [
   ['微信', '约好在微信里发消息或语音反馈。'],
   ['电话', '约好打电话简短回访。'],
   ['面访', '约好到店或见面复看。'],
  ],
 },
 nextFocus: {
  how: '写下下一次联系时首先需要确认的事。',
  example: '“先问夜里醒过几次，再核对是否按约定记录。”',
 },
 save_options: {
  how: '填写完成度和你下一步要做的事，决定用哪个保存入口。',
  choices: [
   ['暂存草稿', '这次先写到这里，下次打开本次记录继续。'],
   ['提交并查看对照', '本次已经填完，提交后去看观察对照。'],
   ['提交并进入第 3 天', '本次已经填完，接着直接打开下一节点。'],
  ],
 },
 first_form_kind: {
  how: '先选这份档案记录的是谁。',
  choices: [['为他人记录','与一位服务对象约定记录，填写本人的资料。'],['为自己记录','记录自己的状态，可以补记所在期次。']],
 },
 class_name: {how:'为自己建档时，按参加的班级或期次填写。',example:'第五期 · 泉州。'},
 name: {how:'填写本人同意使用的姓名或称呼。',example:'可填“林女士”。'},
 created_on: {how:'填写建立这份档案的日期。首次观察和实际开始日可以分别核对。',example:'12 月 1 日建立档案，建档日期选 12 月 1 日。'},
 birth_date: {how:'按本人确认的出生日期依次填年、月、日，页面据此显示年龄。',example:'出生于 1990 年 2 月 28 日，年填 1990，月填 2，日填 28。'},
 age: {how:'周岁由已填出生年月日自动显示。核对年、月、日即可。',example:'改正出生月份后，页面会重新计算周岁。'},
 gender: {how:'按本人提供的信息填，未提供时选择未填写。',choices:[['未填写','本人还没有提供这项信息。'],['男','本人提供的信息为男。'],['女','本人提供的信息为女。']]},
 phone: {how:'填写已核对的手机号。大陆号码用 11 位，其他地区带国际区号。',example:'大陆号码写成 13800000000 这样的 11 位格式。'},
 contact: {how:'补记双方已确认的其他联系方式，可留空。',example:'“已加微信，后续通过微信联系。”'},
 partner_name: {how:'核对负责本次服务的伙伴称呼。',example:'由李记录员负责时填“李记录员”。'},
 service_code: {how:'首次保存后系统生成服务编号，回看已有档案时用编号核对。',example:'保存后档案页会显示 A 开头的编号。'},
 consent_record: {how:'先和本人说明记录用途，再按本人答复选择。',choices:[['同意','本人明确同意为本次观察和跟进建档。'],['不同意','本人没有同意建档，先和本人确认意愿。']]},
 needs: {how:'用本人表达的需要来选，可以多选。',choices:[['日常养护，保持状态','本人想定期记一记平时的状态。'],['近期劳累，希望恢复','本人说最近比较忙，想先观察休息和精力。'],['有具体困扰，希望改善','本人能说出一件最想跟进的事，例如夜里反复醒。']]},
 feelings: {how:'按本人当前描述选择，可以同时记录几项。',choices:[['精神不足','本人说近来做事没精神。'],['睡眠不稳','本人说近日夜里反复醒。'],['食欲变化','本人说胃口比平时有变化。'],['排便不畅','本人说排便比平时费力。'],['情绪波动','本人说近来情绪起伏比较多。'],['体力下降','本人说平常的活动做得比之前吃力。']]},
 wish: {how:'优先写本人最想跟进的一件事，用本人自己的说法。',example:'“想先了解最近为什么夜里容易醒，希望连续记一周。”'},
 detail: {how:'记当前具体发生了什么，有时间或频次时一同写下。',example:'“本人说近一周大约有三晚夜里醒，醒后半小时左右才再睡着。”'},
 extra: {how:'补记本人还想交代、本页其他位置尚未记录的事。',example:'“工作日晚上联系比较方便。”'},
 allergy: {how:'照实记录本人报告的过敏情况。尚未核对时可写明待确认。',example:'“本人说曾对某个产品有过反应，名称待本人查原记录。”'},
 meds: {how:'记录本人报告仍在用的药品或产品及已确认的安排。',example:'“本人正在按医嘱用药，具体名称等本人核对包装后补录。”'},
 consent_photo: {how:'单独询问本人是否同意拍摄和保存本次舌象照片。',choices:[['同意','本人明确同意拍摄并用于本次观察记录。'],['不同意','本人只同意文字记录，按其选择记录。']]},
 consent_teaching: {how:'依据本人对去标识教学用途的独立答复。',choices:[['勾选','本人已单独同意将去除个人标识的记录用于教学案例。'],['留空','本人没有明确同意教学用途，或还没有询问。']]},
 followup_date: {how:'填写本次实际联系或完成观察的日期。跨日补填时照真实发生日填写。',example:'12 月 3 日电话联系，12 月 4 日补填，记录日期选 12 月 3 日。'},
 followup_quote: {how:'把本人这次说的感受按原话记下来。可以写时间、变化和本人最关心的事。',example:'“昨晚比前几天早睡，夜里还是醒过一次。”'},
 usage: {how:'先核对这段时间实际怎么用，发生变化再补写。',choices:[['按原方案或上次安排','本人确认按页面对应的上一套方案或上次实际安排使用。'],['有变化','有一项漏用、停用或时间改了，打开明细记清。'],['未使用','本人明确说这一段没有实际使用。'],['未核对','本次没有问到或对方还没确认。']]},
 action: {how:'先记本人确认的整体执行情况，具体变化可记在相应行动下。',choices:[['已落实','本人确认这段时间按约定做了。'],['部分落实','本人做了其中一部分。'],['未落实','本人确认这段时间没有执行。'],['未核对','这次暂未确认执行情况。']]},
 usageNote: {how:'记实际发生的变动，写明哪一项、何时和怎么变。',example:'“本人说周二漏记，周三恢复按原约定记录。仍需复核具体时间。”'},
 discomfort_status: {how:'询问本人这段时间有没有新出现的不适，或原有不适加重。',choices:[['未核对','这次还没有核对此事。'],['没有','本人明确表示这段时间没有新不适，也没有原不适加重。'],['有','本人报告新不适或原来的不适变明显，可补记出现时间和原话。']]},
 discomfort_time: {how:'按本人记得的起始时间写，可以写大致时段。',example:'“本人说是昨天晚饭后开始的，具体时间记不清。”'},
 discomfort_note: {how:'如实记录本人怎样描述这次感觉，后续处理另填在本次处理。',example:'“本人说昨晚开始头晕，比前几天明显。”'},
 followup_plan_decision: {how:'核对下一段已经商定的方案处理。',choices:[['待填写','本次仍在核对，决定稍后记录。'],['沿用','双方已确认继续沿用已有安排。'],['调整','双方已确认变动，记清改的是哪一项。'],['暂停','双方已确认暂缓执行，记录后续联系。'],['专业咨询','需要先向专业人员核对相关问题。']]},
 add_actual_product: {how:'只添加本人已经实际使用过的产品，已知名称可在清单中选择。',choices:[['清单中的品名','照原记录或包装选择对应品名，再填实际用法。'],['其他产品（手填）','清单没有相符品名时，录入完整的原名称。']]},
 product_status: {how:'按本人确认的实际情况记录这一个产品。',choices:[['待核对','本次还没有确认这一项。'],['已使用','本人确认这段时间实际使用过。'],['未使用','本人明确表示没有使用这一项。'],['已填写','实际使用的具体信息已经录入，可以核对下面的字段。']]},
 product_time: {how:'记录本人说的实际使用时间，可写时间点或相对时段。',example:'“本人说是在晚餐后”，实际时间照其原话填写。'},
 product_amount: {how:'据实录入本人报告的每次量，单位独立填写。',example:'原话里有“数字＋单位”，这里照实记录数字，在单位栏另填单位。'},
 product_unit: {how:'按原包装或原记录填写实际使用的计量单位。',example:'原记录以“袋”计量，就填“袋”。'},
 product_times: {how:'填这段时间本人报告的实际每日次数。',example:'本人已经核对了实际次数时，将确认的次数填在这里。'},
 product_note: {how:'补记这一个产品出现的实际变化或仍待核对的信息。',example:'“本人说周二漏用一次，具体时间待核对。”'},
 handling: {how:'根据本次回访实际确认的处理选一项，原因另写。',choices:[['待定','本次问题还在核对。'],['维持','双方确认目前按原安排跟进。'],['复核','发现信息未核实，安排再次核对。'],['调整','双方已确认变动，记清下一步。'],['暂停','已经确认暂缓相关安排。'],['咨询','双方确认先向专业人员核对问题。']]},
 handlingReason: {how:'说明为什么作出上述处理，以及已经约定的下一步。',example:'“这次没有核对到原包装，双方约定下次联系时对照照片再确认。”'},
 compare: {how:'对照所选节点，在相同条件下记录本项的观察变化。',choices:[['好转','两次资料都清楚，按原表的记录口径确认本项向好。'],['不变','两次都看得清，本项没有明显变化。'],['变差','两次资料可比，按原表的记录口径确认本项变差。'],['未评','条件不同、照片看不清，或还没有复看。']]},
 week_compare_reference: {how:'选这一次要对照的既有观察。切换后可分别填写各次对照。',choices:[['首次观察','想核对从服务开始到现在的变化。'],['上一周','想核对最近一周的变化。'],['其他已记录节点','需要回看某一次明确观察时，选对应的现场日期。']]},
 lifeChange: {how:'根据本人的说法记录和此前相比的生活体感。',choices:[['好转','本人说这段时间睡得比之前踏实。'],['不变','本人说和平常差不多。'],['变差','本人说近日比上一次更觉得疲惫。'],['未评','还没有问到或本人暂未作评价。']]},
 tongueChange: {how:'记录本次与参照观察在舌象资料中能看清的变化。',choices:[['向好','复核可比资料后，按表内口径确认向好。'],['不变','复核后没有明显变化。'],['变差','复核可比资料后，按表内口径确认变差。'],['未评','资料不足或本次没有复看。']]},
 partnerReview: {how:'总结这段服务中确认的变化、困难和下次重点。',example:'“睡眠记录已补齐，产品实际情况仍待确认。下次用电话核对约定。”'},
 nextService: {how:'按已经商定的服务方向选择。',choices:[['继续服务','双方确认继续下一阶段，并约定下一次联系。'],['结束本阶段','双方确认这一阶段到此，记好当前回执。'],['专业咨询','继续前需要向专业人员核对相关问题。']]},
 finish_followup: {how:'确认本次已经记录完，再完成本次回访。',choices:[['暂存草稿','本次还要继续写，下次回到当前节点续填。'],['完成本次回访','已核对好本次记录和约定，点击后可查看回执。']]},
 save_later_visit: {how:'按记录完成度和接下来要做的事选择。',choices:[['暂存草稿','先保存当前进度，下次继续填写。'],['提交并查看对照','本次写完后打开观察对照。'],['提交并进入下一阶段或继续服务','本次写完后打开下一个节点。到当前最后一周时，可选择新增一次回访。']]},
 schedule_start: {how:'实际开始日算作第 1 天。选已经确认的实际开始日期。',example:'双方确认是 12 月 2 日开始，日期选 12 月 2 日，并核对系统带出的节点。'},
 schedule_stage: {how:'选择要调整的那个未完成回访节点。续周时页面会列出将新增的节点。',example:'只要改第 7 天的联系，选择“第 7 天节点”。'},
 schedule_date: {how:'把双方新约定的回访日期填到这里。',example:'双方改约 12 月 6 日，日期选 12 月 6 日。'},
 schedule_state: {how:'按当前已经确认的服务执行状态选择。',choices:[['按约跟进','双方仍按约定继续联系和记录。'],['尚未开始','实际服务尚未开始，先按已有安排联系。'],['暂停使用','实际使用已经暂缓，仍可保留后续联系。']]},
 schedule_shift: {how:'决定这次改约是否同时移动后面的未完成节点。',choices:[['勾选','后续未完成节点随本节点一起顺延或提前。'],['留空','只修改选中的那次联系。']]},
 schedule_note: {how:'用一句话记录改约原因或双方的特别约定。',example:'“对方本周出差，已商定改到下周同一天联系。”'},
 self_date: {how:'选您实际填写这次感受的日期，页面通常会带出今天。',example:'补填昨天实际记录的感受时，选昨天。'},
 self_quote: {how:'用自己的话，说最想让上医了解的一件事。',example:'“这两天夜里比平时容易醒，想在下次联系时聊一下。”'},
 self_action: {how:'按您这段时间实际做的情况选择。',choices:[['已落实','这段时间已经按约定做了。'],['部分落实','做了一部分，还有没做到的地方。'],['未落实','这段时间没有做这项约定。'],['尚未约定','还没有和上医约定这项行动。']]},
 self_consent: {how:'读清本次反馈的用途，再根据您的实际选择确认。',choices:[['勾选','这是您本人的反馈，也同意交给有权处理本档案的人用于跟进。'],['留空','您还在考虑，或希望先向上医了解用途。']]},
 org_status: {how:'按老师整理工作的实际进度选择。',choices:[['待整理','还在阅读或等待补充。'],['已整理','本次整理完毕，可以回看评语和标签。']]},
 tags: {how:'输入能帮助检索的主题词，多个词用逗号隔开。',example:'作息记录，连续观察。'},
 comment: {how:'记录老师自己的观察、教学要点或建议复核的问题。',example:'“两次照片的光线不同，下次可在相同条件下复看。”'},
};

export function formGuideFor(key) {
 if (typeof key !== 'string') return null;
 const score = /^(self_)?rating_(\w+)$/.exec(key);
 if (score && Object.hasOwn(scores, score[2])) return {
  how: '按本人这一阶段的实际感受选分。下面是理解各档的例子。',
  choices: scoreOptions.map((label, i) => [label, scores[score[2]][i]])
   .concat([[score[1]?'暂不评价':'未评', score[1]?'这一项拿不准，可以选择暂不评价。':'本次未问到这一项，或本人还没有评分。']]),
 };
 const action = /^action_(agree|agreement|frequency|status|feedback)_(\w+)$/.exec(key);
 if (action && Object.hasOwn(actions, action[2])) {
  const [example, time] = actions[action[2]];
  if (action[1] === 'agree') return {
   how: '确认双方已经商定具体行动后，再勾选。',
   choices: [['勾选', example], ['留空', '还没有约定，完成讨论后再记录。']],
  };
  if (action[1] === 'status') return guides.action;
  if (action[1] === 'feedback') return {
   how: '补记已做到的内容、没有做到的原因，或双方确认的调整。',
   example: '“本人说这几天忙，有两天遗漏。下次联系时一起核对记录。”',
  };
  return action[1] === 'agreement'
   ? {how: '用一句话写清本人已经同意做什么。', example}
   : {how: '写清约定的频次、时间或触发条件。', example:time};
 }
 const field = key.replace(/^((?:plan_)?product_\w+)_\d+$/, '$1').replace(/^compare_\d+$/, 'compare');
 return Object.hasOwn(guides, field) ? guides[field] : null;
}

export function formGuideButton(key, label, caption = '', contentKey = key) {
 if (!formGuideFor(contentKey)) return '';
 const title = label.replace(/<[^>]*>/g,'').replace(/\s+(?:\*|必填)$/,'').trim();
 const content = caption ? esc(caption)+'<span class="form-guide-icon" aria-hidden="true">?</span>' : '示例';
 return '<button type="button" class="form-guide-trigger'+(caption?' form-guide-score':'')+
  '" data-form-guide="'+esc(key)+'" data-form-guide-key="'+esc(contentKey)+'" data-form-guide-label="'+esc(title)+
  '" aria-haspopup="dialog" aria-controls="form-guide-dialog" aria-label="查看'+esc(title)+'的填写示例">'+content+'</button>';
}

export function withFormGuide(label, button) {
 return button ? '<span class="form-guide-caption">'+label+button+'</span>' : label;
}

function formGuideDialog() {
 return '<dialog id="form-guide-dialog" aria-labelledby="form-guide-title">'+
  '<div class="form-guide-heading"><h2 id="form-guide-title"></h2>'+
  '<button type="button" class="text-btn" data-form-guide-close autofocus>关闭</button></div>'+
  '<div data-form-guide-content></div></dialog>';
}

function openFormGuide(dialog, trigger) {
 const guide = formGuideFor(trigger.dataset.formGuideKey);
 if (!guide || !dialog || dialog.open) return;
 dialog.querySelector('#form-guide-title').textContent = trigger.dataset.formGuideLabel+' · 填写示例';
 const key = trigger.dataset.formGuideKey;
 const priorPlanLabel = key === 'usage'
  ? trigger.closest('fieldset')?.querySelector('input[value="按原记录"] + span')?.textContent.trim()
  : null;
 const nextStepLabel = key === 'save_later_visit'
  ? trigger.form?.querySelector('button[value="continue"]')?.textContent.trim()
  : null;
 const choices = guide.choices?.map(([label, description], index) => {
  const shownLabel = (index === 0 && priorPlanLabel) || (index === 2 && nextStepLabel) || label;
  return '<div><dt>'+esc(shownLabel)+'</dt><dd>'+esc(description)+'</dd></div>';
 }).join('');
 dialog.querySelector('[data-form-guide-content]').innerHTML =
  '<p>'+esc(guide.how)+'</p>'+
  (choices ? '<dl class="form-guide-options">'+choices+'</dl>' : '')+
  (guide.example ? '<p class="form-guide-sample"><strong>填写示例</strong>'+esc(guide.example)+'</p>' : '');
 trigger.focus({preventScroll:true});
 dialog.showModal();
}

export function installFormGuides(document, available = () => true) {
 let dialog;
 document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-form-guide]');
  if (trigger && available()) {
   if (!dialog) {
    document.body.insertAdjacentHTML('beforeend', formGuideDialog());
    dialog = document.getElementById('form-guide-dialog');
   }
   openFormGuide(dialog, trigger);
  }
  if (event.target.closest('[data-form-guide-close]')) dialog?.close();
 });
}
