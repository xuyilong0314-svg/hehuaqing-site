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
};

export function firstObservationGuide(key) {
 if (typeof key !== 'string') return null;
 const score = /^rating_(\w+)$/.exec(key);
 if (score && Object.hasOwn(scores, score[1])) return {
  how: '请本人按此刻的感受选分。下面是理解各档的例子。',
  choices: scoreOptions.map((label, i) => [label, scores[score[1]][i]])
   .concat([['未评', '本次未问到这一项，或本人还没有评分。']]),
 };
 const action = /^action_(agree|agreement|frequency)_(\w+)$/.exec(key);
 if (action && Object.hasOwn(actions, action[2])) {
  const [example, time] = actions[action[2]];
  if (action[1] === 'agree') return {
   how: '确认双方已经商定具体行动后，再勾选。',
   choices: [['勾选', example], ['留空', '还没有约定，完成讨论后再记录。']],
  };
  return action[1] === 'agreement'
   ? {how: '用一句话写清本人已经同意做什么。', example}
   : {how: '写清约定的频次、时间或触发条件。', example:time};
 }
 const field = key.replace(/^(plan_product_\w+)_\d+$/, '$1');
 return Object.hasOwn(guides, field) ? guides[field] : null;
}

export function firstExampleButton(key, label, caption = '') {
 if (!firstObservationGuide(key)) return '';
 const content = caption ? esc(caption)+'<span class="first-example-icon" aria-hidden="true">?</span>' : '示例';
 return '<button type="button" class="first-example-trigger'+(caption?' first-example-score':'')+
  '" data-first-example="'+esc(key)+'" data-first-example-label="'+esc(label)+
  '" aria-haspopup="dialog" aria-controls="first-example-dialog" aria-label="查看'+esc(label)+'的填写示例">'+content+'</button>';
}

export function withFirstExample(label, button) {
 return button ? '<span class="first-example-caption">'+label+button+'</span>' : label;
}

export function firstExampleDialog() {
 return '<dialog id="first-example-dialog" aria-labelledby="first-example-title">'+
  '<div class="first-example-heading"><h2 id="first-example-title"></h2>'+
  '<button type="button" class="text-btn" data-first-example-close autofocus>关闭</button></div>'+
  '<div data-first-example-content></div></dialog>';
}

export function openFirstExample(dialog, trigger) {
 const guide = firstObservationGuide(trigger.dataset.firstExample);
 if (!guide || !dialog || dialog.open) return;
 dialog.querySelector('#first-example-title').textContent = trigger.dataset.firstExampleLabel+' · 填写示例';
 const choices = guide.choices?.map(([label, description]) =>
  '<div><dt>'+esc(label)+'</dt><dd>'+esc(description)+'</dd></div>').join('');
 dialog.querySelector('[data-first-example-content]').innerHTML =
  '<p>'+esc(guide.how)+'</p>'+
  (choices ? '<dl class="first-example-options">'+choices+'</dl>' : '')+
  (guide.example ? '<p class="first-example-sample"><strong>填写示例</strong>'+esc(guide.example)+'</p>' : '');
 trigger.focus({preventScroll:true});
 dialog.showModal();
}
