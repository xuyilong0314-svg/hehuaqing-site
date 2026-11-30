import {esc, ITEMS} from './core.js?v=20261126-paper-entry-1';

const DISCOMFORT_STATES = ['未核对', '没有', '有'];

export function discomfortFields(data, {field, area, choiceGroup}) {
  const current = data.discomfort || {};
  const open = current.status === '有';
  return '<div class="followup-discomfort">' +
    choiceGroup('这段时间有新的不适，或原有不适加重吗？', 'discomfort_status',
      DISCOMFORT_STATES.includes(current.status) ? current.status : '未核对', DISCOMFORT_STATES) +
    '<fieldset class="followup-discomfort-detail" data-discomfort-detail' + (open ? '' : ' hidden disabled') + '>' +
    '<legend>补充不适情况（选填）</legend>' +
    field('什么时候出现', 'discomfort_time', current.time || '', 'text',
      'maxlength="80" placeholder="大概时间也可以"') +
    area('本人怎么描述', 'discomfort_note', current.note || '') +
    '</fieldset></div>';
}

export function syncDiscomfortFields(form) {
  const detail = form.querySelector('[data-discomfort-detail]');
  if (!detail) return;
  const open = form.elements.discomfort_status.value === '有';
  detail.hidden = detail.disabled = !open;
}

export function readDiscomfort(fields) {
  const status = fields.get('discomfort_status');
  if (!DISCOMFORT_STATES.includes(status)) return null;
  if (status !== '有') return {status};
  return {
    status,
    time: String(fields.get('discomfort_time') || '').trim(),
    note: String(fields.get('discomfort_note') || '').trim()
  };
}

export function firstScorePreview(ratings) {
  return '<dl class="first-score-preview">' + ITEMS.map(([key, label]) =>
    '<div><dt>' + label + '</dt><dd>' + esc(ratings[key] ?? '未评') + '</dd></div>').join('') + '</dl>';
}

export function quickFollowupContext(caseRecord, previous) {
  const concern = String(caseRecord.baseline?.wish || '').trim();
  const agreement = Object.values(previous?.data?.actions || {})
    .find(action => action?.agreed && String(action.agreement || '').trim());
  const previousFocus = agreement ? [agreement.agreement, agreement.frequency].filter(Boolean).join(' · ') :
    String(previous?.data?.nextFocus || '').trim();
  return '<dl class="followup-context"><div><dt>本人最想跟进</dt><dd>' + esc(concern || '待了解') +
    '</dd></div>' + (previousFocus ? '<div><dt>上次约定</dt><dd>' + esc(previousFocus) + '</dd></div>' : '') + '</dl>';
}

export function followupReceipt(caseRecord, observation, nextDate) {
  if (observation?.status !== 'submitted') return '';
  const {data, id, actual_date: date} = observation;
  const formatDate = value => esc(value?.replace(/-(\d{2})-(\d{2})$/, ' 年 $1 月 $2 日') || '待约定');
  return '<section id="followup-receipt" class="followup-receipt" tabindex="-1" aria-labelledby="followup-receipt-title">' +
    '<h3 id="followup-receipt-title">本次回访已完成</h3>' +
    '<p>实际回访 ' + formatDate(date) + '</p>' +
    '<p>下次联系 ' + formatDate(nextDate) + (nextDate && data?.nextMethod ? ' · ' + esc(data.nextMethod) : '') + '</p>' +
    '<a class="btn secondary" href="#/case/' + esc(caseRecord.id) + '/compare?visit=' + encodeURIComponent(id) +
    '">查看评分和照片对照</a></section>';
}

export function hasFollowupContent(data, hasPhoto) {
  const notes = [data.quote, data.usageNote, data.observationNote, data.photoReference, data.handlingReason, data.paperNextDate];
  const checked = value => Boolean(value && value !== '未核对' && value !== '待定');
  const tongue = data.tongue;
  return Boolean(hasPhoto || data.clientSelfId || notes.some(value => value?.trim()) ||
    Object.values(data.ratings).some(score => score > 0) ||
    checked(data.usage) || checked(data.action) || checked(data.handling) || checked(data.discomfort?.status) ||
    Object.values(data.actions).some(action => checked(action.status) || action.feedback?.trim()) ||
    tongue.elements?.length || checked(tongue.form) || checked(tongue.axis) ||
    Object.values(tongue).some(value => ['好', '不好', '阴舌', '阳舌'].includes(value)) ||
    data.products.some(product => (product.useStatus && product.useStatus !== '待核对') ||
      [product.time, product.amount, product.perDay, product.note].some(value => value?.trim())));
}
